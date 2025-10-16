/**
 * Hair Segmentation
 * Uses MediaPipe-enhanced color-based approach to detect hair regions
 * Now integrated with face landmarks for better accuracy
 */

import { getFaceLandmarksModel, Landmark } from './faceLandmarks';

// Type definition for ImageData (web API)
declare const ImageData: any;

export class HairSegmentationModel {
  private isReady = false;
  private faceLandmarksModel = getFaceLandmarksModel();
  private useMediaPipe = true;

  /**
   * Initialize the hair segmentation
   */
  async load(): Promise<boolean> {
    try {
      console.log('[HairSeg] Loading hair segmentation...');

      // Disable MediaPipe on mobile to avoid Reanimated conflicts
      // Only enable on web platform
      const Platform = require('react-native').Platform;

      if (Platform.OS === 'web') {
        // Try to load MediaPipe for enhanced detection (web only)
        try {
          const loaded = await this.faceLandmarksModel.load();
          if (loaded) {
            console.log('[HairSeg] MediaPipe face landmarks loaded successfully (web)');
            this.useMediaPipe = true;
          } else {
            console.log('[HairSeg] MediaPipe not available, using color-based detection');
            this.useMediaPipe = false;
          }
        } catch (error) {
          console.log('[HairSeg] MediaPipe load failed, using color-based detection:', error);
          this.useMediaPipe = false;
        }
      } else {
        // Mobile: disable MediaPipe to avoid conflicts with Reanimated
        console.log('[HairSeg] Mobile platform detected, using color-based detection only');
        this.useMediaPipe = false;
      }

      this.isReady = true;
      return true;
    } catch (error) {
      console.error('[HairSeg] Load error:', error);
      this.isReady = true; // Still mark as ready for basic functionality
      return false;
    }
  }

  /**
   * Segment hair from canvas using MediaPipe-enhanced approach
   * Detects face landmarks first, then applies color-based hair detection
   * with better region focusing
   *
   * @param canvas - Canvas element with video frame
   * @returns ImageData with hair mask (grayscale, 0-255)
   */
  async segment(canvas: HTMLCanvasElement): Promise<ImageData | null> {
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

      // Try to detect face landmarks if MediaPipe is available
      let landmarks: Landmark[] | null = null;
      if (this.useMediaPipe && this.faceLandmarksModel.isLoaded()) {
        try {
          landmarks = await this.faceLandmarksModel.detect(canvas);
        } catch (error) {
          console.log('[HairSeg] Face detection failed, using fallback:', error);
        }
      }

      // Create mask
      const maskData = new Uint8ClampedArray(width * height * 4);

      // Calculate hair region bounds from face landmarks
      let hairRegion = { top: 0, bottom: height * 0.7 };
      if (landmarks && landmarks.length > 0) {
        // Find the forehead (top of face) and chin (bottom of face)
        const foreheadY = Math.min(...landmarks.slice(0, 100).map(l => l.y));
        const chinY = Math.max(...landmarks.slice(100, 200).map(l => l.y));

        // Hair is typically above forehead
        hairRegion = {
          top: 0,
          bottom: foreheadY + (chinY - foreheadY) * 0.3 // Include some forehead area
        };
      }

      // Hair detection algorithm with MediaPipe enhancement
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

          // Focus on hair region (either detected or upper portion)
          let regionWeight = 1.0;
          if (y < hairRegion.bottom) {
            regionWeight = Math.max(0, 1 - (y / hairRegion.bottom));
          } else {
            regionWeight = 0;
          }

          // Darker pixels are more likely to be hair
          if (brightness < 120 && regionWeight > 0) {
            const darknessFactor = 1 - (brightness / 120);
            hairProbability = darknessFactor * regionWeight;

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
