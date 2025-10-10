/**
 * Hair Segmentation
 * Uses a simple color-based approach to detect hair regions
 * TODO: Replace with ML model for better accuracy
 */

export class HairSegmentationModel {
  private isReady = false;

  /**
   * Initialize the hair segmentation
   */
  async load(): Promise<boolean> {
    try {
      console.log('[HairSeg] Using color-based hair detection');
      this.isReady = true;
      return true;
    } catch (error) {
      console.error('[HairSeg] Load error:', error);
      return false;
    }
  }

  /**
   * Segment hair from canvas using color-based approach
   * Detects darker regions in upper portion of frame as hair
   *
   * @param canvas - Canvas element with video frame
   * @returns ImageData with hair mask (grayscale, 0-255)
   */
  segment(canvas: HTMLCanvasElement): ImageData | null {
    if (!this.isReady) {
      console.warn('[HairSeg] Model not loaded');
      return null;
    }

    try {
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return null;

      const width = canvas.width;
      const height = canvas.height;

      // Get image data
      const imageData = ctx.getImageData(0, 0, width, height);
      const pixels = imageData.data;

      // Create mask
      const maskData = new Uint8ClampedArray(width * height * 4);

      // Simple hair detection algorithm:
      // 1. Focus on upper 70% of frame (where hair typically is)
      // 2. Detect darker pixels (hair is usually darker than skin)
      // 3. Use distance from top to weight the mask

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const idx = (y * width + x) * 4;

          const r = pixels[idx];
          const g = pixels[idx + 1];
          const b = pixels[idx + 2];

          // Calculate brightness (luminance)
          const brightness = 0.299 * r + 0.587 * g + 0.114 * b;

          // Hair detection heuristic
          let hairProbability = 0;

          // Focus on upper portion of frame
          const topWeight = Math.max(0, 1 - (y / height) / 0.7);

          // Darker pixels are more likely to be hair
          if (brightness < 120) {
            const darknessFactor = 1 - (brightness / 120);
            hairProbability = darknessFactor * topWeight;

            // Boost for very dark pixels (likely hair)
            if (brightness < 60) {
              hairProbability = Math.min(1, hairProbability * 1.5);
            }
          }

          // Apply some spatial filtering (simple edge detection boost)
          // Hair often has texture/edges
          if (x > 0 && x < width - 1 && y > 0 && y < height - 1) {
            const leftIdx = (y * width + (x - 1)) * 4;
            const rightIdx = (y * width + (x + 1)) * 4;

            const leftBrightness = 0.299 * pixels[leftIdx] + 0.587 * pixels[leftIdx + 1] + 0.114 * pixels[leftIdx + 2];
            const rightBrightness = 0.299 * pixels[rightIdx] + 0.587 * pixels[rightIdx + 1] + 0.114 * pixels[rightIdx + 2];

            const edgeStrength = Math.abs(leftBrightness - rightBrightness);
            if (edgeStrength > 20) {
              hairProbability = Math.min(1, hairProbability * 1.2);
            }
          }

          // Convert to 0-255 range
          const maskValue = Math.floor(hairProbability * 255);

          maskData[idx] = maskValue;
          maskData[idx + 1] = maskValue;
          maskData[idx + 2] = maskValue;
          maskData[idx + 3] = 255;
        }
      }

      return new ImageData(maskData, width, height);
    } catch (error) {
      console.error('[HairSeg] Segmentation error:', error);
      return null;
    }
  }

  /**
   * Check if model is loaded
   */
  isLoaded(): boolean {
    return this.isReady;
  }

  /**
   * Dispose of the model
   */
  dispose() {
    this.isReady = false;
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
