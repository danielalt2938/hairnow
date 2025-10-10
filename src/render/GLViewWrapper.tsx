import React, { useRef, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { GLView, ExpoWebGLRenderingContext } from 'expo-gl';
import * as tf from '@tensorflow/tfjs';
import { useAppStore, ColorState } from '../state/store';
import { FPSMonitor } from '../utils/fpsMonitor';
import { createTexture, uploadTensorToTexture, createFramebuffer } from './textures';

// Import shader sources
import vertexShaderSource from './shaders/vertex.glsl';
import colorizeShaderSource from './shaders/colorize.glsl';
import compositeShaderSource from './shaders/composite.glsl';

interface GLViewWrapperProps {
  videoFrame: tf.Tensor3D | null;
  hairMask: tf.Tensor2D | null;
  faceOcclusionMask: Uint8Array | null;
  backOverlayTexture: WebGLTexture | null;
  frontOverlayTexture: WebGLTexture | null;
  onFPSUpdate?: (fps: number) => void;
  onGLContextReady?: (gl: ExpoWebGLRenderingContext) => void;
}

export const GLViewWrapper: React.FC<GLViewWrapperProps> = ({
  videoFrame,
  hairMask,
  faceOcclusionMask,
  backOverlayTexture,
  frontOverlayTexture,
  onFPSUpdate,
  onGLContextReady,
}) => {
  const glRef = useRef<ExpoWebGLRenderingContext | null>(null);
  const fpsMonitorRef = useRef(new FPSMonitor());
  const rafRef = useRef<number>();

  // Shader programs
  const [colorizeProgram, setColorizeProgram] = useState<WebGLProgram | null>(null);
  const [compositeProgram, setCompositeProgram] = useState<WebGLProgram | null>(null);

  // Textures
  const [videoTexture, setVideoTexture] = useState<WebGLTexture | null>(null);
  const [hairMaskTexture, setHairMaskTexture] = useState<WebGLTexture | null>(null);
  const [faceOcclusionTexture, setFaceOcclusionTexture] = useState<WebGLTexture | null>(null);
  const [tintedFramebuffer, setTintedFramebuffer] = useState<{
    framebuffer: WebGLFramebuffer;
    texture: WebGLTexture;
  } | null>(null);

  // Get state from store
  const {
    mode,
    currentColor,
    ombreEnabled,
    ombreRootColor,
    ombreTipColor,
    colorStrength,
    selectedStyleId,
    styleColorizeEnabled,
    styleStrength,
    showBeforeAfter,
  } = useAppStore();

  // Initialize GL context
  const onContextCreate = async (gl: ExpoWebGLRenderingContext) => {
    glRef.current = gl;

    // Compile shaders
    const colorizeProg = compileProgram(gl, vertexShaderSource, colorizeShaderSource);
    const compositeProg = compileProgram(gl, vertexShaderSource, compositeShaderSource);

    if (!colorizeProg || !compositeProg) {
      console.error('[GLView] Shader compilation failed');
      return;
    }

    setColorizeProgram(colorizeProg);
    setCompositeProgram(compositeProg);

    // Create framebuffer for intermediate tinted video
    const fb = createFramebuffer(gl, gl.drawingBufferWidth, gl.drawingBufferHeight);
    if (fb) {
      setTintedFramebuffer(fb);
    }

    // Notify parent
    onGLContextReady?.(gl);

    // Start render loop
    renderLoop();
  };

  // Render loop
  const renderLoop = () => {
    if (!glRef.current || !colorizeProgram || !compositeProgram) return;

    const gl = glRef.current;

    // Record FPS
    fpsMonitorRef.current.recordFrame();
    const fps = fpsMonitorRef.current.getFPS();
    onFPSUpdate?.(fps.average);

    // Clear canvas
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    // Render based on mode and data availability
    if (videoFrame && videoTexture) {
      if (mode === 'color' && hairMask && hairMaskTexture) {
        renderColorMode(gl);
      } else if (mode === 'style' && selectedStyleId) {
        renderStyleMode(gl);
      } else {
        // Just show video
        renderPassthrough(gl);
      }
    }

    gl.endFrameEXP();

    rafRef.current = requestAnimationFrame(renderLoop);
  };

  // Render color mode
  const renderColorMode = (gl: ExpoWebGLRenderingContext) => {
    if (!colorizeProgram || !videoTexture || !hairMaskTexture) return;

    // Use colorize shader
    gl.useProgram(colorizeProgram);

    // Set uniforms
    const uniforms = {
      videoTex: getUniformLocation(gl, colorizeProgram, 'videoTex'),
      hairMaskTex: getUniformLocation(gl, colorizeProgram, 'hairMaskTex'),
      tintColor: getUniformLocation(gl, colorizeProgram, 'tintColor'),
      strength: getUniformLocation(gl, colorizeProgram, 'strength'),
      isOmbre: getUniformLocation(gl, colorizeProgram, 'isOmbre'),
      rootColor: getUniformLocation(gl, colorizeProgram, 'rootColor'),
      tipColor: getUniformLocation(gl, colorizeProgram, 'tipColor'),
      ombreDirection: getUniformLocation(gl, colorizeProgram, 'ombreDirection'),
      featherPx: getUniformLocation(gl, colorizeProgram, 'featherPx'),
      resolution: getUniformLocation(gl, colorizeProgram, 'resolution'),
    };

    // Bind textures
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, videoTexture);
    gl.uniform1i(uniforms.videoTex, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, hairMaskTexture);
    gl.uniform1i(uniforms.hairMaskTex, 1);

    // Set color uniforms
    const tintRGB = hslToRgb(currentColor.h, currentColor.s, currentColor.l);
    gl.uniform3f(uniforms.tintColor, tintRGB[0], tintRGB[1], tintRGB[2]);
    gl.uniform1f(uniforms.strength, showBeforeAfter ? 0 : colorStrength);

    // Ombre
    gl.uniform1i(uniforms.isOmbre, ombreEnabled ? 1 : 0);
    if (ombreEnabled) {
      const rootRGB = hslToRgb(ombreRootColor.h, ombreRootColor.s, ombreRootColor.l);
      const tipRGB = hslToRgb(ombreTipColor.h, ombreTipColor.s, ombreTipColor.l);
      gl.uniform3f(uniforms.rootColor, rootRGB[0], rootRGB[1], rootRGB[2]);
      gl.uniform3f(uniforms.tipColor, tipRGB[0], tipRGB[1], tipRGB[2]);
    }

    gl.uniform2f(uniforms.ombreDirection, 0, 1); // Vertical
    gl.uniform1f(uniforms.featherPx, 3.0);
    gl.uniform2f(uniforms.resolution, gl.drawingBufferWidth, gl.drawingBufferHeight);

    // Draw full-screen quad
    drawQuad(gl, colorizeProgram);
  };

  // Render style mode
  const renderStyleMode = (gl: ExpoWebGLRenderingContext) => {
    // TODO: Implement style compositing
    // For now, just render video
    renderPassthrough(gl);
  };

  // Render passthrough (just video)
  const renderPassthrough = (gl: ExpoWebGLRenderingContext) => {
    // Simple passthrough: copy video texture to framebuffer
    // For simplicity, use colorize shader with strength=0
    if (!colorizeProgram || !videoTexture) return;

    gl.useProgram(colorizeProgram);

    const uniforms = {
      videoTex: getUniformLocation(gl, colorizeProgram, 'videoTex'),
      hairMaskTex: getUniformLocation(gl, colorizeProgram, 'hairMaskTex'),
      strength: getUniformLocation(gl, colorizeProgram, 'strength'),
    };

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, videoTexture);
    gl.uniform1i(uniforms.videoTex, 0);

    // Dummy mask
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, hairMaskTexture || videoTexture);
    gl.uniform1i(uniforms.hairMaskTex, 1);

    gl.uniform1f(uniforms.strength, 0);

    drawQuad(gl, colorizeProgram);
  };

  // Update textures when tensors change
  useEffect(() => {
    if (!glRef.current || !videoFrame) return;

    uploadTensorToTexture(glRef.current, videoFrame, videoTexture).then((tex) => {
      if (tex && !videoTexture) setVideoTexture(tex);
    });
  }, [videoFrame]);

  useEffect(() => {
    if (!glRef.current || !hairMask) return;

    uploadTensorToTexture(glRef.current, hairMask, hairMaskTexture).then((tex) => {
      if (tex && !hairMaskTexture) setHairMaskTexture(tex);
    });
  }, [hairMask]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return <GLView style={styles.glView} onContextCreate={onContextCreate} />;
};

// Helper: compile shader program
function compileProgram(
  gl: ExpoWebGLRenderingContext,
  vertexSource: string,
  fragmentSource: string
): WebGLProgram | null {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);

  if (!vertexShader || !fragmentShader) return null;

  const program = gl.createProgram();
  if (!program) return null;

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('[GLView] Program link error:', gl.getProgramInfoLog(program));
    return null;
  }

  return program;
}

function compileShader(
  gl: ExpoWebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('[GLView] Shader compile error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }

  return shader;
}

function getUniformLocation(
  gl: ExpoWebGLRenderingContext,
  program: WebGLProgram,
  name: string
): WebGLUniformLocation | null {
  return gl.getUniformLocation(program, name);
}

function drawQuad(gl: ExpoWebGLRenderingContext, program: WebGLProgram) {
  const positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);

  const positions = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
  gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

  const positionLoc = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(positionLoc);
  gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  gl.deleteBuffer(positionBuffer);
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h /= 360;
  s /= 100;
  l /= 100;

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
}

const styles = StyleSheet.create({
  glView: {
    flex: 1,
  },
});
