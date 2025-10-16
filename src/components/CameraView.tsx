import React, { useRef, useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, Image as RNImage, Platform } from 'react-native';
import { CameraView as ExpoCameraView, useCameraPermissions } from 'expo-camera';
import { GLView } from 'expo-gl';
import * as FileSystem from 'expo-file-system';
import { Asset } from 'expo-asset';
import { getHairSegmentationModel } from '../ml/hairSegmentation';
import { useAppStore } from '../state/store';
import { FPSMonitor } from '../utils/fpsMonitor';
import { DebugOverlay } from './DebugOverlay';

// Type definitions for web APIs when Platform.OS === 'web'
declare const window: any;
declare const document: any;
declare const ImageData: any;

/**
 * Native Camera View with Live Hair Coloring
 * Captures frames, detects hair, and applies color in real-time
 */

export const CameraView: React.FC = () => {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<ExpoCameraView>(null);
  const glRef = useRef<any>(null);
  const processingRef = useRef(false);
  const fpsMonitor = useRef(new FPSMonitor());
  const hairSegModel = useRef(getHairSegmentationModel());

  // State
  const [fps, setFps] = useState(0);
  const [glReady, setGlReady] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [currentFrame, setCurrentFrame] = useState<string | null>(null);
  const [hairMask, setHairMask] = useState<ImageData | null>(null);

  const {
    cameraEnabled,
    mode,
    currentColor,
    colorStrength,
    ombreEnabled,
    ombreRootColor,
    ombreTipColor,
    showBeforeAfter,
  } = useAppStore();

  // Load models
  useEffect(() => {
    const loadModels = async () => {
      try {
        await hairSegModel.current.load();
        setModelsLoaded(true);
        console.log('[CameraView] Models loaded');
      } catch (error) {
        console.error('[CameraView] Model loading error:', error);
        // Still set as loaded to allow basic functionality
        setModelsLoaded(true);
      }
    };
    loadModels();
  }, []);

  // Request permission
  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  // Capture frames loop
  useEffect(() => {
    if (!cameraEnabled || !modelsLoaded || !permission?.granted) return;

    let active = true;
    let consecutiveErrors = 0;
    const MAX_CONSECUTIVE_ERRORS = 5;

    const captureLoop = async () => {
      while (active && cameraRef.current && consecutiveErrors < MAX_CONSECUTIVE_ERRORS) {
        try {
          if (!processingRef.current) {
            processingRef.current = true;

            // Capture frame with better error handling
            const photo = await cameraRef.current.takePictureAsync({
              quality: 0.3,
              base64: false,
              skipProcessing: true,
            });

            if (photo && photo.uri) {
              setCurrentFrame(photo.uri);

              // Process frame for hair detection
              if (mode === 'color') {
                await processFrameForHair(photo.uri);
              }

              // Reset error counter on success
              consecutiveErrors = 0;
            }

            processingRef.current = false;
          }

          // Wait a bit before next capture (controls FPS)
          await new Promise(resolve => setTimeout(resolve, 100)); // ~10 FPS capture rate
        } catch (error) {
          console.error('[CameraView] Capture error:', error);
          processingRef.current = false;
          consecutiveErrors++;

          // If too many errors, stop the loop to prevent crash
          if (consecutiveErrors >= MAX_CONSECUTIVE_ERRORS) {
            console.error('[CameraView] Too many consecutive errors, stopping capture loop');
            break;
          }

          // Wait longer after error before retrying
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
    };

    captureLoop();

    return () => {
      active = false;
    };
  }, [cameraEnabled, modelsLoaded, permission, mode]);

  // Process frame for hair detection (Native Compatible)
  const processFrameForHair = async (uri: string) => {
    try {
      if (Platform.OS === 'web') {
        // Web: Use standard DOM APIs with MediaPipe support
        const img = new window.Image();
        img.crossOrigin = 'anonymous';

        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = uri;
        });

        const canvas = document.createElement('canvas');
        canvas.width = 640;
        canvas.height = 480;
        const ctx = canvas.getContext('2d');

        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          // segment is now async
          const mask = await hairSegModel.current.segment(canvas);
          if (mask) setHairMask(mask);
        }
      } else {
        // Native: Create a simple gradient mask as placeholder
        // TODO: Implement proper hair detection using GL pixel readback
        const width = 640;
        const height = 480;
        const maskData = new Uint8ClampedArray(width * height * 4);

        // Simple gradient: stronger at top (where hair is)
        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            const idx = (y * width + x) * 4;

            // Gradient from top (255) to middle (0)
            const topWeight = Math.max(0, 1 - (y / height) / 0.6);
            const maskValue = Math.floor(topWeight * 255);

            maskData[idx] = maskValue;
            maskData[idx + 1] = maskValue;
            maskData[idx + 2] = maskValue;
            maskData[idx + 3] = 255;
          }
        }

        setHairMask(new ImageData(maskData, width, height));
      }
    } catch (error) {
      console.error('[CameraView] Processing error:', error);
    }
  };

  // Render loop
  useEffect(() => {
    if (!glReady || !cameraEnabled) return;

    let animationId: number;

    const renderLoop = () => {
      if (glRef.current) {
        // Record FPS
        fpsMonitor.current.recordFrame();
        const currentFps = fpsMonitor.current.getFPS();
        setFps(currentFps.average);

        // Render frame
        renderFrame(glRef.current);
      }

      animationId = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [glReady, cameraEnabled, currentFrame, hairMask, currentColor, colorStrength, ombreEnabled, showBeforeAfter, mode]);

  // Render to GL
  const renderFrame = (gl: any) => {
    try {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);

      if (!gl.program) {
        initShaders(gl);
      }

      if (!gl.program) return;

      gl.useProgram(gl.program);

      // Upload video texture if we have a frame
      if (currentFrame && !gl.loadingTexture) {
        loadTextureFromUri(gl, currentFrame);
      }

      // Upload hair mask texture if available
      if (hairMask && mode === 'color') {
        uploadMaskTexture(gl, hairMask);
      }

      // Set uniforms
      if (gl.videoTexture) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, gl.videoTexture);
        gl.uniform1i(gl.getUniformLocation(gl.program, 'videoTex'), 0);

        if (gl.maskTexture && mode === 'color') {
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, gl.maskTexture);
          gl.uniform1i(gl.getUniformLocation(gl.program, 'hairMaskTex'), 1);

          // Color uniforms
          const h = currentColor.h / 360;
          const s = currentColor.s / 100;
          const l = currentColor.l / 100;
          const rgb = hslToRgb(h, s, l);

          gl.uniform3f(gl.getUniformLocation(gl.program, 'tintColor'), rgb[0], rgb[1], rgb[2]);
          gl.uniform1f(gl.getUniformLocation(gl.program, 'strength'), showBeforeAfter ? 0 : colorStrength);
          gl.uniform1i(gl.getUniformLocation(gl.program, 'isOmbre'), ombreEnabled ? 1 : 0);

          if (ombreEnabled) {
            const rootRgb = hslToRgb(ombreRootColor.h / 360, ombreRootColor.s / 100, ombreRootColor.l / 100);
            const tipRgb = hslToRgb(ombreTipColor.h / 360, ombreTipColor.s / 100, ombreTipColor.l / 100);
            gl.uniform3f(gl.getUniformLocation(gl.program, 'rootColor'), rootRgb[0], rootRgb[1], rootRgb[2]);
            gl.uniform3f(gl.getUniformLocation(gl.program, 'tipColor'), tipRgb[0], tipRgb[1], tipRgb[2]);
          }
        } else {
          // No mask, just passthrough
          gl.uniform1f(gl.getUniformLocation(gl.program, 'strength'), 0);
        }

        drawQuad(gl);
      }

      gl.endFrameEXP();
    } catch (error) {
      console.error('[CameraView] Render frame error:', error);
    }
  };

  // Load texture from URI (Native Compatible)
  const loadTextureFromUri = async (gl: any, uri: string) => {
    if (gl.loadingTexture) return;

    gl.loadingTexture = true;

    try {
      if (Platform.OS === 'web') {
        // Web: Use Image element
        const img = new window.Image();
        img.crossOrigin = 'anonymous';

        img.onload = () => {
          if (!gl.videoTexture) {
            gl.videoTexture = gl.createTexture();
          }

          gl.bindTexture(gl.TEXTURE_2D, gl.videoTexture);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);

          gl.loadingTexture = false;
        };

        img.onerror = () => {
          console.error('[CameraView] Failed to load texture');
          gl.loadingTexture = false;
        };

        img.src = uri;
      } else {
        // Native: Use expo-gl's texture loading
        const asset = await Asset.fromURI(uri).downloadAsync();

        if (!gl.videoTexture) {
          gl.videoTexture = gl.createTexture();
        }

        gl.bindTexture(gl.TEXTURE_2D, gl.videoTexture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

        // Load texture from native asset
        await gl.texImage2DAsync(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, asset);

        gl.loadingTexture = false;
      }
    } catch (error) {
      console.error('[CameraView] Texture load error:', error);
      gl.loadingTexture = false;
    }
  };

  // Upload mask texture (Native Compatible)
  const uploadMaskTexture = (gl: any, mask: ImageData) => {
    if (!gl.maskTexture) {
      gl.maskTexture = gl.createTexture();
    }

    try {
      if (Platform.OS === 'web') {
        // Web: Use canvas
        const canvas = document.createElement('canvas');
        canvas.width = mask.width;
        canvas.height = mask.height;
        const ctx = canvas.getContext('2d');

        if (ctx) {
          ctx.putImageData(mask, 0, 0);

          gl.bindTexture(gl.TEXTURE_2D, gl.maskTexture);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
        }
      } else {
        // Native: Upload ImageData directly
        gl.bindTexture(gl.TEXTURE_2D, gl.maskTexture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

        // Upload raw pixel data
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          mask.width,
          mask.height,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          new Uint8Array(mask.data)
        );
      }
    } catch (error) {
      console.error('[CameraView] Mask texture upload error:', error);
    }
  };

  // Initialize shaders
  const initShaders = (gl: any) => {
    const vertexShader = `
      attribute vec2 position;
      varying vec2 vUv;
      void main() {
        vUv = position * 0.5 + 0.5;
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    const fragmentShader = `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D videoTex;
      uniform sampler2D hairMaskTex;
      uniform vec3 tintColor;
      uniform float strength;
      uniform int isOmbre;
      uniform vec3 rootColor;
      uniform vec3 tipColor;

      vec3 hsl2rgb(vec3 hsl) {
        float h = hsl.x;
        float s = hsl.y;
        float l = hsl.z;
        float c = (1.0 - abs(2.0 * l - 1.0)) * s;
        float x = c * (1.0 - abs(mod(h * 6.0, 2.0) - 1.0));
        float m = l - c / 2.0;
        vec3 rgb;
        if (h < 1.0/6.0) rgb = vec3(c, x, 0.0);
        else if (h < 2.0/6.0) rgb = vec3(x, c, 0.0);
        else if (h < 3.0/6.0) rgb = vec3(0.0, c, x);
        else if (h < 4.0/6.0) rgb = vec3(0.0, x, c);
        else if (h < 5.0/6.0) rgb = vec3(x, 0.0, c);
        else rgb = vec3(c, 0.0, x);
        return rgb + m;
      }

      vec3 rgb2hsl(vec3 rgb) {
        float maxC = max(max(rgb.r, rgb.g), rgb.b);
        float minC = min(min(rgb.r, rgb.g), rgb.b);
        float delta = maxC - minC;
        float h = 0.0, s = 0.0, l = (maxC + minC) / 2.0;
        if (delta > 0.0001) {
          s = l < 0.5 ? delta / (maxC + minC) : delta / (2.0 - maxC - minC);
          if (rgb.r >= maxC) h = (rgb.g - rgb.b) / delta + (rgb.g < rgb.b ? 6.0 : 0.0);
          else if (rgb.g >= maxC) h = (rgb.b - rgb.r) / delta + 2.0;
          else h = (rgb.r - rgb.g) / delta + 4.0;
          h /= 6.0;
        }
        return vec3(h, s, l);
      }

      void main() {
        vec4 videoColor = texture2D(videoTex, vUv);
        float hairMask = texture2D(hairMaskTex, vUv).r / 255.0;

        vec3 finalTint = tintColor;
        if (isOmbre == 1) {
          finalTint = mix(rootColor, tipColor, vUv.y);
        }

        vec3 hsl = rgb2hsl(videoColor.rgb);
        vec3 tintHsl = rgb2hsl(finalTint);
        vec3 colorized = hsl2rgb(vec3(tintHsl.x, tintHsl.y, hsl.z));

        vec3 finalColor = mix(videoColor.rgb, colorized, hairMask * strength);
        gl_FragColor = vec4(finalColor, 1.0);
      }
    `;

    const vs = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vs, vertexShader);
    gl.compileShader(vs);

    const fs = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fs, fragmentShader);
    gl.compileShader(fs);

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    gl.program = program;
  };

  // Draw quad
  const drawQuad = (gl: any) => {
    if (!gl.quadBuffer) {
      gl.quadBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.quadBuffer);
      const positions = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
      gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.quadBuffer);
    const posLoc = gl.getAttribLocation(gl.program, 'position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  // HSL to RGB
  const hslToRgb = (h: number, s: number, l: number): [number, number, number] => {
    let r, g, b;
    if (s === 0) {
      r = g = b = l;
    } else {
      const hue2rgb = (p: number, q: number, t: number) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
      };
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1 / 3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1 / 3);
    }
    return [r, g, b];
  };

  // GL context ready
  const onContextCreate = (gl: any) => {
    try {
      glRef.current = gl;
      setGlReady(true);
      console.log('[CameraView] GL ready');
    } catch (error) {
      console.error('[CameraView] GL context creation error:', error);
    }
  };

  if (!permission?.granted) {
    return (
      <View style={styles.container}>
        <View style={styles.placeholder} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Hidden camera for capture */}
      <View style={styles.hiddenCamera}>
        <ExpoCameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing="front"
        />
      </View>

      {/* GL rendering */}
      <GLView
        style={StyleSheet.absoluteFill}
        onContextCreate={onContextCreate}
      />

      {/* Debug */}
      <DebugOverlay fps={fps} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  hiddenCamera: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  placeholder: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
});
