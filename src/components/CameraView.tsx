import React, { useRef, useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { CameraView as ExpoCameraView, useCameraPermissions } from 'expo-camera';
import { GLView } from 'expo-gl';
import { useAppStore } from '../state/store';
import { FPSMonitor } from '../utils/fpsMonitor';
import { DebugOverlay } from './DebugOverlay';

/**
 * Native-compatible Camera View
 * Works on iOS, Android, and Web
 */

export const CameraView: React.FC = () => {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<ExpoCameraView>(null);
  const glRef = useRef<any>(null);
  const animationFrameRef = useRef<number>();
  const fpsMonitor = useRef(new FPSMonitor());

  // State
  const [fps, setFps] = useState(0);
  const [glReady, setGlReady] = useState(false);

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

  // Request camera permission
  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  // Render loop
  const renderFrame = useCallback(() => {
    if (!glRef.current || !glReady) {
      animationFrameRef.current = requestAnimationFrame(renderFrame);
      return;
    }

    const gl = glRef.current;

    // Record FPS
    fpsMonitor.current.recordFrame();
    const currentFps = fpsMonitor.current.getFPS();
    setFps(currentFps.average);

    // Simple passthrough rendering for now
    // (Hair detection will be added once we can capture camera frames)
    renderPassthrough(gl);

    animationFrameRef.current = requestAnimationFrame(renderFrame);
  }, [glReady, mode, currentColor, colorStrength, ombreEnabled, showBeforeAfter]);

  // Start render loop when GL is ready
  useEffect(() => {
    if (glReady && cameraEnabled) {
      renderFrame();
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [glReady, cameraEnabled, renderFrame]);

  // Render passthrough (displays camera directly)
  const renderPassthrough = (gl: any) => {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);

    // Create gradient placeholder (will show camera once integrated)
    gl.clearColor(0.1, 0.1, 0.15, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    if (!gl.program) {
      initSimpleShader(gl);
    }

    if (gl.program) {
      gl.useProgram(gl.program);

      // Set time uniform for animation
      const time = Date.now() / 1000;
      const timeLoc = gl.getUniformLocation(gl.program, 'time');
      gl.uniform1f(timeLoc, time);

      // Set color uniform
      const h = currentColor.h / 360;
      const s = currentColor.s / 100;
      const l = currentColor.l / 100;
      const rgb = hslToRgb(h, s, l);

      const colorLoc = gl.getUniformLocation(gl.program, 'color');
      gl.uniform3f(colorLoc, rgb[0], rgb[1], rgb[2]);

      const strengthLoc = gl.getUniformLocation(gl.program, 'strength');
      gl.uniform1f(strengthLoc, showBeforeAfter ? 0 : colorStrength);

      drawQuad(gl);
    }

    gl.endFrameEXP();
  };

  // Initialize simple shader (placeholder until camera frames available)
  const initSimpleShader = (gl: any) => {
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
      uniform float time;
      uniform vec3 color;
      uniform float strength;

      void main() {
        // Animated gradient placeholder
        vec2 uv = vUv;

        // Create a simple gradient
        float gradient = uv.y;

        // Add some animation
        float wave = sin(uv.x * 10.0 + time) * 0.1;
        gradient += wave;

        // Mix with selected color
        vec3 baseColor = vec3(gradient * 0.2, gradient * 0.2, gradient * 0.3);
        vec3 tintedColor = mix(baseColor, color, strength * 0.3);

        gl_FragColor = vec4(tintedColor, 1.0);
      }
    `;

    const vs = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vs, vertexShader);
    gl.compileShader(vs);

    if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
      console.error('Vertex shader error:', gl.getShaderInfoLog(vs));
      return;
    }

    const fs = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fs, fragmentShader);
    gl.compileShader(fs);

    if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
      console.error('Fragment shader error:', gl.getShaderInfoLog(fs));
      return;
    }

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(program));
      return;
    }

    gl.program = program;
  };

  // Draw full-screen quad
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

  // HSL to RGB conversion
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
    glRef.current = gl;
    setGlReady(true);
    console.log('[CameraView] GL context ready');
  };

  if (!permission) {
    return (
      <View style={styles.container}>
        <View style={styles.placeholder} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <View style={styles.placeholder} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Camera view (hidden for now, will be used for texture source) */}
      <View style={styles.cameraContainer}>
        <ExpoCameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing="front"
        />
      </View>

      {/* GL rendering overlay */}
      <GLView
        style={StyleSheet.absoluteFill}
        onContextCreate={onContextCreate}
      />

      {/* Debug overlay */}
      <DebugOverlay fps={fps} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraContainer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.3, // Semi-visible so you can see camera is working
  },
  placeholder: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
});
