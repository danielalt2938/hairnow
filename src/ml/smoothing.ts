import * as tf from '@tensorflow/tfjs';
import { cleanupTensors } from './tfInit';
import { Landmark, StyleTransform } from './faceLandmarks';

/**
 * Temporal smoothing for masks using Exponential Moving Average (EMA)
 */

export class MaskSmoother {
  private previousMask: tf.Tensor2D | null = null;
  private alpha: number;

  constructor(alpha: number = 0.7) {
    this.alpha = alpha; // Higher = more weight to previous frame (smoother but more lag)
  }

  /**
   * Apply EMA smoothing to a hair mask
   * @param currentMask - Current frame mask [H, W]
   * @returns Smoothed mask
   */
  smooth(currentMask: tf.Tensor2D): tf.Tensor2D {
    if (!this.previousMask) {
      // First frame, just store and return
      this.previousMask = tf.keep(currentMask.clone());
      return currentMask;
    }

    // EMA: smoothed = alpha * prev + (1 - alpha) * current
    const smoothed = tf.tidy(() => {
      const weighted_prev = tf.mul(this.previousMask!, this.alpha);
      const weighted_current = tf.mul(currentMask, 1 - this.alpha);
      return tf.add(weighted_prev, weighted_current) as tf.Tensor2D;
    });

    // Update previous mask
    this.previousMask.dispose();
    this.previousMask = tf.keep(smoothed.clone());

    return smoothed;
  }

  /**
   * Reset the smoother (e.g., when camera restarts)
   */
  reset() {
    if (this.previousMask) {
      this.previousMask.dispose();
      this.previousMask = null;
    }
  }

  /**
   * Update alpha parameter
   */
  setAlpha(alpha: number) {
    this.alpha = Math.max(0, Math.min(1, alpha));
  }
}

/**
 * Smooth landmarks using EMA
 */
export class LandmarkSmoother {
  private previousLandmarks: Landmark[] | null = null;
  private alpha: number;

  constructor(alpha: number = 0.6) {
    this.alpha = alpha;
  }

  /**
   * Apply EMA smoothing to landmarks
   */
  smooth(currentLandmarks: Landmark[]): Landmark[] {
    if (!this.previousLandmarks || this.previousLandmarks.length !== currentLandmarks.length) {
      this.previousLandmarks = JSON.parse(JSON.stringify(currentLandmarks));
      return currentLandmarks;
    }

    const smoothed = currentLandmarks.map((current, i) => {
      const prev = this.previousLandmarks![i];
      return {
        x: this.alpha * prev.x + (1 - this.alpha) * current.x,
        y: this.alpha * prev.y + (1 - this.alpha) * current.y,
        z: current.z !== undefined && prev.z !== undefined
          ? this.alpha * prev.z + (1 - this.alpha) * current.z
          : current.z,
      };
    });

    this.previousLandmarks = smoothed;
    return smoothed;
  }

  reset() {
    this.previousLandmarks = null;
  }

  setAlpha(alpha: number) {
    this.alpha = Math.max(0, Math.min(1, alpha));
  }
}

/**
 * Smooth style transforms (scale, rotation, translation)
 */
export class TransformSmoother {
  private previousTransform: StyleTransform | null = null;
  private alpha: number;

  constructor(alpha: number = 0.7) {
    this.alpha = alpha;
  }

  /**
   * Apply EMA smoothing to transform
   */
  smooth(currentTransform: StyleTransform): StyleTransform {
    if (!this.previousTransform) {
      this.previousTransform = { ...currentTransform };
      return currentTransform;
    }

    const smoothed: StyleTransform = {
      translate: [
        this.alpha * this.previousTransform.translate[0] +
          (1 - this.alpha) * currentTransform.translate[0],
        this.alpha * this.previousTransform.translate[1] +
          (1 - this.alpha) * currentTransform.translate[1],
      ],
      scale:
        this.alpha * this.previousTransform.scale + (1 - this.alpha) * currentTransform.scale,
      rotationRad:
        this.alpha * this.previousTransform.rotationRad +
        (1 - this.alpha) * currentTransform.rotationRad,
    };

    this.previousTransform = smoothed;
    return smoothed;
  }

  reset() {
    this.previousTransform = null;
  }

  setAlpha(alpha: number) {
    this.alpha = Math.max(0, Math.min(1, alpha));
  }
}

/**
 * Apply morphological operations to clean up mask
 * (Optional: erosion/dilation to remove noise)
 */
export function morphologicalClose(mask: tf.Tensor2D, kernelSize: number = 3): tf.Tensor2D {
  return tf.tidy(() => {
    // Dilation followed by erosion
    // This is a simplified version; full implementation would use proper morphological ops
    const dilated = tf.maxPool(
      tf.expandDims(tf.expandDims(mask, 0), -1),
      [kernelSize, kernelSize],
      [1, 1],
      'same'
    );
    const eroded = tf.avgPool(dilated, [kernelSize, kernelSize], [1, 1], 'same');

    return tf.squeeze(eroded) as tf.Tensor2D;
  });
}
