import { Landmark, StyleTransform } from '../ml/faceLandmarks';
import { HairStyle } from '../state/store';

/**
 * Transform utilities for positioning style overlays
 */

/**
 * Calculate 2D transform matrix from landmarks and style config
 */
export function calculateStyleMatrix(
  transform: StyleTransform,
  style: HairStyle,
  scaleAdjust: number = 1.0,
  offsetXAdjust: number = 0,
  offsetYAdjust: number = 0,
  canvasWidth: number,
  canvasHeight: number
): {
  matrix: number[]; // 3x3 transformation matrix
  translate: [number, number];
  scale: number;
  rotate: number;
} {
  // Apply style defaults and adjustments
  const finalScale = transform.scale * style.defaultScale * scaleAdjust;
  const finalOffsetX = style.defaultOffsetX + offsetXAdjust;
  const finalOffsetY = style.defaultOffsetY + offsetYAdjust;

  // Final translation
  const translate: [number, number] = [
    transform.translate[0] + finalOffsetX,
    transform.translate[1] + finalOffsetY,
  ];

  // Build 2D transformation matrix (for WebGL)
  // Order: translate -> rotate -> scale
  const cos = Math.cos(transform.rotationRad);
  const sin = Math.sin(transform.rotationRad);

  // 3x3 matrix in column-major order (WebGL format)
  const matrix = [
    finalScale * cos,  finalScale * sin,  0,
    -finalScale * sin, finalScale * cos,  0,
    translate[0],      translate[1],      1,
  ];

  return {
    matrix,
    translate,
    scale: finalScale,
    rotate: transform.rotationRad,
  };
}

/**
 * Convert landmarks to face occlusion mask vertices
 * Creates a polygon around face area for occlusion rendering
 */
export function getLandmarksToFacePolygon(landmarks: Landmark[]): number[][] {
  // Face contour indices (approximate MediaPipe FaceMesh contour)
  const faceContourIndices = [
    10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
    397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
    172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109
  ];

  return faceContourIndices
    .filter(i => i < landmarks.length)
    .map(i => [landmarks[i].x, landmarks[i].y]);
}

/**
 * Generate face occlusion mask texture data
 * Renders face polygon into a bitmap
 */
export function generateFaceOcclusionMask(
  landmarks: Landmark[],
  width: number,
  height: number
): Uint8Array {
  // Create canvas for rasterization
  const maskData = new Uint8Array(width * height * 4);

  // Get face polygon
  const facePolygon = getLandmarksToFacePolygon(landmarks);

  if (facePolygon.length === 0) {
    return maskData; // Empty mask
  }

  // Simple polygon fill (scanline algorithm)
  // For production, you might want to use a library or more efficient method

  // Find bounding box
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  facePolygon.forEach(([x, y]) => {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  });

  // Clip to canvas bounds
  minX = Math.max(0, Math.floor(minX));
  minY = Math.max(0, Math.floor(minY));
  maxX = Math.min(width - 1, Math.ceil(maxX));
  maxY = Math.min(height - 1, Math.ceil(maxY));

  // Scanline fill
  for (let y = minY; y <= maxY; y++) {
    const intersections: number[] = [];

    // Find intersections with polygon edges
    for (let i = 0; i < facePolygon.length; i++) {
      const [x1, y1] = facePolygon[i];
      const [x2, y2] = facePolygon[(i + 1) % facePolygon.length];

      if ((y1 <= y && y < y2) || (y2 <= y && y < y1)) {
        const x = x1 + ((y - y1) / (y2 - y1)) * (x2 - x1);
        intersections.push(x);
      }
    }

    // Sort intersections
    intersections.sort((a, b) => a - b);

    // Fill between pairs of intersections
    for (let i = 0; i < intersections.length; i += 2) {
      if (i + 1 < intersections.length) {
        const startX = Math.max(0, Math.floor(intersections[i]));
        const endX = Math.min(width - 1, Math.ceil(intersections[i + 1]));

        for (let x = startX; x <= endX; x++) {
          const idx = (y * width + x) * 4;
          maskData[idx] = 255;     // R
          maskData[idx + 1] = 255; // G
          maskData[idx + 2] = 255; // B
          maskData[idx + 3] = 255; // A
        }
      }
    }
  }

  return maskData;
}

/**
 * Apply feathering to face mask edges
 */
export function featherMask(maskData: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  const feathered = new Uint8Array(maskData.length);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      let count = 0;

      // Box blur
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = x + dx;
          const ny = y + dy;

          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            const idx = (ny * width + nx) * 4;
            sum += maskData[idx];
            count++;
          }
        }
      }

      const avg = sum / count;
      const idx = (y * width + x) * 4;
      feathered[idx] = avg;
      feathered[idx + 1] = avg;
      feathered[idx + 2] = avg;
      feathered[idx + 3] = 255;
    }
  }

  return feathered;
}
