import {
  calculateStyleMatrix,
  getLandmarksToFacePolygon,
  generateFaceOcclusionMask,
} from '../transform';
import { Landmark, StyleTransform } from '../../ml/faceLandmarks';
import { STYLE_PRESETS } from '../../state/store';

describe('Transform Utils', () => {
  const mockTransform: StyleTransform = {
    translate: [640, 360],
    scale: 1.0,
    rotationRad: 0,
  };

  const mockStyle = STYLE_PRESETS[0]; // Bangs

  describe('calculateStyleMatrix', () => {
    it('should calculate transform matrix with default values', () => {
      const result = calculateStyleMatrix(mockTransform, mockStyle, 1.0, 0, 0, 1280, 720);

      expect(result.scale).toBeCloseTo(1.0);
      expect(result.translate[0]).toBe(640);
      expect(result.translate[1]).toBeCloseTo(340); // 360 + defaultOffsetY
    });

    it('should apply scale adjustment', () => {
      const result = calculateStyleMatrix(mockTransform, mockStyle, 1.5, 0, 0, 1280, 720);

      expect(result.scale).toBeCloseTo(1.5);
    });

    it('should apply offset adjustments', () => {
      const result = calculateStyleMatrix(mockTransform, mockStyle, 1.0, 10, -5, 1280, 720);

      expect(result.translate[0]).toBe(650); // 640 + 10
      expect(result.translate[1]).toBeCloseTo(335); // 360 - 20 - 5
    });

    it('should generate transformation matrix', () => {
      const result = calculateStyleMatrix(mockTransform, mockStyle, 1.0, 0, 0, 1280, 720);

      expect(result.matrix).toBeDefined();
      expect(result.matrix.length).toBe(9); // 3x3 matrix
    });
  });

  describe('getLandmarksToFacePolygon', () => {
    it('should extract face contour from landmarks', () => {
      const mockLandmarks: Landmark[] = Array(500)
        .fill(null)
        .map((_, i) => ({
          x: 100 + i,
          y: 200 + i,
          z: 0,
        }));

      const polygon = getLandmarksToFacePolygon(mockLandmarks);

      expect(polygon.length).toBeGreaterThan(0);
      expect(polygon[0].length).toBe(2); // [x, y]
    });

    it('should handle insufficient landmarks gracefully', () => {
      const mockLandmarks: Landmark[] = [
        { x: 100, y: 200 },
        { x: 150, y: 250 },
      ];

      const polygon = getLandmarksToFacePolygon(mockLandmarks);

      expect(polygon.length).toBeLessThanOrEqual(mockLandmarks.length);
    });
  });

  describe('generateFaceOcclusionMask', () => {
    it('should generate mask of correct size', () => {
      const mockLandmarks: Landmark[] = [
        { x: 50, y: 50 },
        { x: 150, y: 50 },
        { x: 150, y: 150 },
        { x: 50, y: 150 },
      ];

      const width = 200;
      const height = 200;
      const mask = generateFaceOcclusionMask(mockLandmarks, width, height);

      expect(mask.length).toBe(width * height * 4); // RGBA
    });

    it('should create non-empty mask for valid landmarks', () => {
      const mockLandmarks: Landmark[] = [
        { x: 50, y: 50 },
        { x: 150, y: 50 },
        { x: 150, y: 150 },
        { x: 50, y: 150 },
      ];

      const mask = generateFaceOcclusionMask(mockLandmarks, 200, 200);

      // Check that some pixels are filled (value > 0)
      const hasFilledPixels = Array.from(mask).some((val) => val > 0);
      expect(hasFilledPixels).toBe(true);
    });

    it('should handle empty landmarks', () => {
      const mask = generateFaceOcclusionMask([], 100, 100);

      // Should return empty (all zeros) mask
      const allZeros = Array.from(mask).every((val) => val === 0);
      expect(allZeros).toBe(true);
    });
  });
});
