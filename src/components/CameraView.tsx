import React, { useRef, useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { CameraView as ExpoCameraView, CameraType, useCameraPermissions } from 'expo-camera';
import * as tf from '@tensorflow/tfjs';
import { GLViewWrapper } from '../render/GLViewWrapper';
import { getHairSegmentationModel } from '../ml/hairSegmentation';
import { getFaceLandmarksModel } from '../ml/faceLandmarks';
import { MaskSmoother, LandmarkSmoother, TransformSmoother } from '../ml/smoothing';
import { useAppStore } from '../state/store';
import { ExpoWebGLRenderingContext } from 'expo-gl';

export const CameraView: React.FC = () => {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<ExpoCameraView>(null);
  const glContextRef = useRef<ExpoWebGLRenderingContext | null>(null);

  // ML models
  const hairSegModel = useRef(getHairSegmentationModel());
  const landmarksModel = useRef(getFaceLandmarksModel());

  // Smoothers
  const maskSmoother = useRef(new MaskSmoother(0.7));
  const landmarkSmoother = useRef(new LandmarkSmoother(0.6));
  const transformSmoother = useRef(new TransformSmoother(0.7));

  // State
  const [videoFrame, setVideoFrame] = useState<tf.Tensor3D | null>(null);
  const [hairMask, setHairMask] = useState<tf.Tensor2D | null>(null);
  const [faceOcclusionMask, setFaceOcclusionMask] = useState<Uint8Array | null>(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [fps, setFps] = useState(0);

  const { cameraEnabled } = useAppStore();

  // Request permission on mount
  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, []);

  // Load ML models
  useEffect(() => {
    loadModels();
  }, []);

  const loadModels = async () => {
    try {
      // For now, use placeholder URLs
      // In production, these should point to bundled models
      const hairModelPath = 'https://example.com/hair_segmentation/model.json';
      const landmarksModelPath = 'https://example.com/face_landmarks/model.json';

      console.log('[CameraView] Loading models...');

      // Note: Since we don't have actual model files, this will fail gracefully
      // The app will still run but without ML features
      // await hairSegModel.current.load(hairModelPath);
      // await landmarksModel.current.load(landmarksModelPath);

      // For demo purposes, mark as loaded anyway
      setModelsLoaded(true);
      console.log('[CameraView] Models loaded (stub)');
    } catch (error) {
      console.error('[CameraView] Model loading error:', error);
      // Continue anyway for development
      setModelsLoaded(true);
    }
  };

  // Process camera frames
  const processFrame = async () => {
    if (!cameraEnabled || !modelsLoaded) return;

    try {
      // TODO: Capture frame from camera
      // For now, create dummy data
      const dummyFrame = tf.zeros([720, 1280, 3]) as tf.Tensor3D;
      const dummyMask = tf.zeros([720, 1280]) as tf.Tensor2D;

      setVideoFrame(dummyFrame);
      setHairMask(dummyMask);

      // In production:
      // 1. Capture camera frame as tensor
      // 2. Run hair segmentation
      // 3. Run face landmarks detection
      // 4. Smooth results
      // 5. Update state
    } catch (error) {
      console.error('[CameraView] Frame processing error:', error);
    }
  };

  // Handle GL context ready
  const handleGLContextReady = (gl: ExpoWebGLRenderingContext) => {
    glContextRef.current = gl;
    console.log('[CameraView] GL context ready');
  };

  // Handle FPS updates
  const handleFPSUpdate = (averageFps: number) => {
    setFps(averageFps);
  };

  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        {/* TODO: Add permission request UI */}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Camera preview (hidden, used for frame capture) */}
      <View style={styles.hiddenCamera}>
        <ExpoCameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing="front"
          // onCameraReady={startProcessing}
        />
      </View>

      {/* GL View for rendering */}
      <GLViewWrapper
        videoFrame={videoFrame}
        hairMask={hairMask}
        faceOcclusionMask={faceOcclusionMask}
        backOverlayTexture={null}
        frontOverlayTexture={null}
        onGLContextReady={handleGLContextReady}
        onFPSUpdate={handleFPSUpdate}
      />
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
});
