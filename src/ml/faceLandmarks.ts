/**
 * Face Landmarks Model
 * Uses MediaPipe FaceMesh to detect facial landmarks
 * and compute head pose for overlay positioning
 *
 * NOTE: Lazy-loads TensorFlow to avoid conflicts with Reanimated on mobile
 */

// Lazy-load TensorFlow modules to avoid conflicts with Reanimated
let faceLandmarksDetection: any = null;

async function loadTensorFlowModules() {
  if (faceLandmarksDetection) return faceLandmarksDetection;

  try {
    // Only import on web platform
    const Platform = require('react-native').Platform;
    if (Platform.OS !== 'web') {
      console.log('[FaceLandmarks] Skipping TensorFlow load on mobile platform');
      return null;
    }

    // Dynamically import TensorFlow modules (web only)
    await import('@tensorflow/tfjs-core');
    await import('@tensorflow/tfjs-backend-webgl');
    faceLandmarksDetection = await import('@tensorflow-models/face-landmarks-detection');

    console.log('[FaceLandmarks] TensorFlow modules loaded');
    return faceLandmarksDetection;
  } catch (error) {
    console.error('[FaceLandmarks] Failed to load TensorFlow:', error);
    return null;
  }
}

export interface Landmark {
  x: number;
  y: number;
  z?: number;
}

export interface HeadPose {
  roll: number; // rotation around Z axis (degrees)
  pitch: number; // rotation around X axis (degrees)
  yaw: number; // rotation around Y axis (degrees)
}

export interface StyleTransform {
  translate: [number, number];
  scale: number;
  rotationRad: number;
}

export class FaceLandmarksModel {
  private model: faceLandmarksDetection.FaceLandmarksDetector | null = null;

  // Key landmark indices (MediaPipe FaceMesh)
  private readonly LEFT_EYE_OUTER = 33;
  private readonly RIGHT_EYE_OUTER = 263;
  private readonly NOSE_TIP = 1;
  private readonly CHIN = 152;
  private readonly FOREHEAD = 10;

  /**
   * Load the face landmarks model (web only)
   */
  async load(): Promise<boolean> {
    try {
      console.log('[FaceLandmarks] Loading MediaPipe FaceMesh...');

      // Lazy-load TensorFlow modules
      const detection = await loadTensorFlowModules();
      if (!detection) {
        console.log('[FaceLandmarks] TensorFlow not available on this platform');
        return false;
      }

      this.model = await detection.createDetector(
        detection.SupportedModels.MediaPipeFaceMesh,
        {
          runtime: 'mediapipe',
          solutionPath: 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh',
          maxFaces: 1,
          refineLandmarks: false,
        }
      );

      console.log('[FaceLandmarks] Model loaded successfully');
      return true;
    } catch (error) {
      console.error('[FaceLandmarks] Load error:', error);
      return false;
    }
  }

  /**
   * Detect facial landmarks from image element or canvas
   * @param input - Image, video, or canvas element
   * @returns Array of landmarks or null if no face detected
   */
  async detect(input: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement): Promise<Landmark[] | null> {
    if (!this.model) {
      console.warn('[FaceLandmarks] Model not loaded');
      return null;
    }

    try {
      const predictions = await this.model.estimateFaces(input);

      if (predictions.length === 0) {
        return null;
      }

      const keypoints = predictions[0].keypoints;
      return keypoints.map((kp) => ({
        x: kp.x,
        y: kp.y,
        z: kp.z,
      }));
    } catch (error) {
      console.error('[FaceLandmarks] Detection error:', error);
      return null;
    }
  }

  /**
   * Compute head pose from landmarks
   */
  computeHeadPose(landmarks: Landmark[]): HeadPose {
    if (landmarks.length < 300) {
      return { roll: 0, pitch: 0, yaw: 0 };
    }

    const leftEye = landmarks[this.LEFT_EYE_OUTER];
    const rightEye = landmarks[this.RIGHT_EYE_OUTER];
    const nose = landmarks[this.NOSE_TIP];

    // Roll: rotation around Z axis (tilt left/right)
    const eyeDx = rightEye.x - leftEye.x;
    const eyeDy = rightEye.y - leftEye.y;
    const roll = Math.atan2(eyeDy, eyeDx) * (180 / Math.PI);

    // Yaw: rotation around Y axis (turn left/right)
    const eyeCenterX = (leftEye.x + rightEye.x) / 2;
    const eyeWidth = Math.abs(rightEye.x - leftEye.x);
    const noseOffset = (nose.x - eyeCenterX) / eyeWidth;
    const yaw = noseOffset * 45;

    // Pitch: rotation around X axis (look up/down)
    const pitch = leftEye.z && nose.z ? (nose.z - leftEye.z) * 30 : 0;

    return { roll, pitch, yaw };
  }

  /**
   * Get style transform for overlay positioning
   */
  getStyleTransform(
    landmarks: Landmark[],
    viewport: { w: number; h: number }
  ): StyleTransform {
    if (landmarks.length < 300) {
      return {
        translate: [viewport.w / 2, viewport.h / 2],
        scale: 1.0,
        rotationRad: 0,
      };
    }

    const leftEye = landmarks[this.LEFT_EYE_OUTER];
    const rightEye = landmarks[this.RIGHT_EYE_OUTER];
    const forehead = landmarks[this.FOREHEAD];

    // Calculate scale based on eye distance
    const eyeDistance = Math.sqrt(
      Math.pow(rightEye.x - leftEye.x, 2) + Math.pow(rightEye.y - leftEye.y, 2)
    );
    const baseEyeDistance = 150;
    const scale = eyeDistance / baseEyeDistance;

    // Calculate rotation (roll only for 2D overlays)
    const eyeDx = rightEye.x - leftEye.x;
    const eyeDy = rightEye.y - leftEye.y;
    const rotationRad = Math.atan2(eyeDy, eyeDx);

    // Translation: anchor at forehead/crown
    const translate: [number, number] = [forehead.x, forehead.y];

    return {
      translate,
      scale,
      rotationRad,
    };
  }

  /**
   * Check if model is loaded
   */
  isLoaded(): boolean {
    return this.model !== null;
  }

  /**
   * Dispose of the model
   */
  dispose() {
    if (this.model) {
      this.model.dispose();
      this.model = null;
    }
  }
}

// Singleton instance
let faceLandmarksInstance: FaceLandmarksModel | null = null;

export function getFaceLandmarksModel(): FaceLandmarksModel {
  if (!faceLandmarksInstance) {
    faceLandmarksInstance = new FaceLandmarksModel();
  }
  return faceLandmarksInstance;
}
