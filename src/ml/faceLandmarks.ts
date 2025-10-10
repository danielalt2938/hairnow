import * as tf from '@tensorflow/tfjs';
import { loadModelFromAssets, loadModelFromURL, warmupModel, cleanupTensors } from './tfInit';

/**
 * Face Landmarks Model
 * Uses MediaPipe FaceMesh or similar to detect facial landmarks
 * and compute head pose for overlay positioning
 */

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
  private model: tf.GraphModel | null = null;
  private readonly inputSize = 192; // Typical FaceMesh input size

  // Key landmark indices (MediaPipe FaceMesh)
  private readonly LEFT_EYE_OUTER = 33;
  private readonly RIGHT_EYE_OUTER = 263;
  private readonly NOSE_TIP = 1;
  private readonly CHIN = 152;
  private readonly FOREHEAD = 10;

  /**
   * Load the face landmarks model
   */
  async load(modelPath: string): Promise<boolean> {
    try {
      if (modelPath.startsWith('http')) {
        this.model = await loadModelFromURL(modelPath);
      } else {
        this.model = await loadModelFromAssets(modelPath);
      }

      if (!this.model) {
        throw new Error('Model loading failed');
      }

      // Warm up
      await warmupModel(this.model, [1, this.inputSize, this.inputSize, 3]);

      console.log('[FaceLandmarks] Model loaded and warmed up');
      return true;
    } catch (error) {
      console.error('[FaceLandmarks] Load error:', error);
      return false;
    }
  }

  /**
   * Detect facial landmarks
   * @returns Array of landmarks or null if no face detected
   */
  async detect(imageTensor: tf.Tensor3D): Promise<Landmark[] | null> {
    if (!this.model) {
      console.warn('[FaceLandmarks] Model not loaded');
      return null;
    }

    try {
      const [imgH, imgW] = imageTensor.shape.slice(0, 2);

      // Preprocess
      const preprocessed = tf.tidy(() => {
        const resized = tf.image.resizeBilinear(imageTensor, [this.inputSize, this.inputSize]);
        const normalized = tf.div(resized, 255.0);
        return tf.expandDims(normalized, 0);
      });

      // Run inference
      const output = this.model.predict(preprocessed) as tf.Tensor;

      // Extract landmarks
      // Output is typically [1, num_landmarks, 3] (x, y, z)
      const landmarks = await tf.tidy(() => {
        const squeezed = tf.squeeze(output);
        return squeezed.arraySync() as number[][];
      });

      cleanupTensors(preprocessed, output);

      // Scale landmarks back to original image size
      const scaledLandmarks: Landmark[] = landmarks.map(([x, y, z]) => ({
        x: x * imgW,
        y: y * imgH,
        z: z,
      }));

      return scaledLandmarks;
    } catch (error) {
      console.error('[FaceLandmarks] Detection error:', error);
      return null;
    }
  }

  /**
   * Compute head pose from landmarks
   */
  computeHeadPose(landmarks: Landmark[]): HeadPose {
    // Simple head pose estimation using key points
    const leftEye = landmarks[this.LEFT_EYE_OUTER];
    const rightEye = landmarks[this.RIGHT_EYE_OUTER];
    const nose = landmarks[this.NOSE_TIP];

    // Roll: rotation around Z axis (tilt left/right)
    const eyeDx = rightEye.x - leftEye.x;
    const eyeDy = rightEye.y - leftEye.y;
    const roll = Math.atan2(eyeDy, eyeDx) * (180 / Math.PI);

    // Yaw: rotation around Y axis (turn left/right)
    // Approximation: compare nose position to eye center
    const eyeCenterX = (leftEye.x + rightEye.x) / 2;
    const eyeWidth = Math.abs(rightEye.x - leftEye.x);
    const noseOffset = (nose.x - eyeCenterX) / eyeWidth;
    const yaw = noseOffset * 45; // Rough estimate

    // Pitch: rotation around X axis (look up/down)
    // Use Z coordinates if available, otherwise use Y positions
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
    const leftEye = landmarks[this.LEFT_EYE_OUTER];
    const rightEye = landmarks[this.RIGHT_EYE_OUTER];
    const forehead = landmarks[this.FOREHEAD];

    // Calculate scale based on eye distance (temple-to-temple approximation)
    const eyeDistance = Math.sqrt(
      Math.pow(rightEye.x - leftEye.x, 2) + Math.pow(rightEye.y - leftEye.y, 2)
    );
    const baseEyeDistance = 150; // Reference distance at 1.0 scale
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
