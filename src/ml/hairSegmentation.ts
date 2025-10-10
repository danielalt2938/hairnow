import * as tf from '@tensorflow/tfjs';
import { loadModelFromAssets, loadModelFromURL, warmupModel, cleanupTensors } from './tfInit';

/**
 * Hair Segmentation Model
 * Loads and runs a BiSeNet-style face parsing model to segment hair regions
 */

export class HairSegmentationModel {
  private model: tf.GraphModel | null = null;
  private readonly inputSize = 512; // Model input size
  private readonly hairClassIndex = 17; // Typical hair class in face parsing models

  /**
   * Load the hair segmentation model
   * @param modelPath - Path to model.json or URL
   */
  async load(modelPath: string): Promise<boolean> {
    try {
      // Try loading from assets first, fallback to URL
      if (modelPath.startsWith('http')) {
        this.model = await loadModelFromURL(modelPath);
      } else {
        this.model = await loadModelFromAssets(modelPath);
      }

      if (!this.model) {
        throw new Error('Model loading failed');
      }

      // Warm up the model
      await warmupModel(this.model, [1, this.inputSize, this.inputSize, 3]);

      console.log('[HairSeg] Model loaded and warmed up');
      return true;
    } catch (error) {
      console.error('[HairSeg] Load error:', error);
      return false;
    }
  }

  /**
   * Run inference on a video frame
   * @param videoTexture - GL texture from camera
   * @returns Float tensor [H, W] with hair probabilities (0-1)
   */
  async segment(imageTensor: tf.Tensor3D): Promise<tf.Tensor2D | null> {
    if (!this.model) {
      console.warn('[HairSeg] Model not loaded');
      return null;
    }

    try {
      // Preprocess: resize to model input size and normalize
      const preprocessed = tf.tidy(() => {
        // Resize to model input size
        const resized = tf.image.resizeBilinear(imageTensor, [this.inputSize, this.inputSize]);

        // Normalize to [0, 1] if needed (assuming input is 0-255)
        const normalized = tf.div(resized, 255.0);

        // Add batch dimension [1, H, W, 3]
        return tf.expandDims(normalized, 0);
      });

      // Run inference
      const output = this.model.predict(preprocessed) as tf.Tensor;

      // Extract hair mask
      // Output shape is typically [1, H, W, num_classes]
      const hairMask = tf.tidy(() => {
        // Get hair class probabilities
        const hairProbs = tf.slice(output, [0, 0, 0, this.hairClassIndex], [1, -1, -1, 1]);

        // Remove batch and channel dims [H, W]
        const squeezed = tf.squeeze(hairProbs);

        // Resize back to original size
        const [origH, origW] = imageTensor.shape.slice(0, 2);
        const resized = tf.image.resizeBilinear(
          tf.expandDims(tf.expandDims(squeezed, 0), -1),
          [origH, origW]
        );

        return tf.squeeze(resized) as tf.Tensor2D;
      });

      // Cleanup
      cleanupTensors(preprocessed, output);

      return hairMask;
    } catch (error) {
      console.error('[HairSeg] Inference error:', error);
      return null;
    }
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
let hairSegmentationInstance: HairSegmentationModel | null = null;

export function getHairSegmentationModel(): HairSegmentationModel {
  if (!hairSegmentationInstance) {
    hairSegmentationInstance = new HairSegmentationModel();
  }
  return hairSegmentationInstance;
}
