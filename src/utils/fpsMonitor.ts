/**
 * FPS Monitor - tracks frame rate and provides adaptive resolution recommendations
 */

export class FPSMonitor {
  private frameTimes: number[] = [];
  private lastFrameTime: number = 0;
  private readonly maxSamples = 60;

  // Metrics
  private currentFPS = 0;
  private avgFPS = 0;
  private minFPS = Infinity;
  private maxFPS = 0;

  // Adaptive settings
  private readonly targetFPS = 25;
  private readonly minFPS_threshold = 20;
  private readonly maxFPS_threshold = 28;

  recordFrame() {
    const now = performance.now();
    if (this.lastFrameTime > 0) {
      const deltaTime = now - this.lastFrameTime;
      this.frameTimes.push(deltaTime);

      if (this.frameTimes.length > this.maxSamples) {
        this.frameTimes.shift();
      }

      this.calculateMetrics();
    }
    this.lastFrameTime = now;
  }

  private calculateMetrics() {
    if (this.frameTimes.length === 0) return;

    // Current FPS (last frame)
    const lastDelta = this.frameTimes[this.frameTimes.length - 1];
    this.currentFPS = 1000 / lastDelta;

    // Average FPS
    const avgDelta = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
    this.avgFPS = 1000 / avgDelta;

    // Min/Max FPS
    const fpsSamples = this.frameTimes.map((dt) => 1000 / dt);
    this.minFPS = Math.min(...fpsSamples);
    this.maxFPS = Math.max(...fpsSamples);
  }

  getFPS() {
    return {
      current: Math.round(this.currentFPS),
      average: Math.round(this.avgFPS),
      min: Math.round(this.minFPS),
      max: Math.round(this.maxFPS),
    };
  }

  shouldReduceResolution(): boolean {
    return this.avgFPS < this.minFPS_threshold && this.frameTimes.length >= 30;
  }

  shouldIncreaseResolution(): boolean {
    return this.avgFPS > this.maxFPS_threshold && this.frameTimes.length >= 30;
  }

  reset() {
    this.frameTimes = [];
    this.lastFrameTime = 0;
    this.currentFPS = 0;
    this.avgFPS = 0;
    this.minFPS = Infinity;
    this.maxFPS = 0;
  }
}

// Resolution management
export interface Resolution {
  width: number;
  height: number;
  label: string;
}

export const RESOLUTIONS: Resolution[] = [
  { width: 960, height: 540, label: '540p' },
  { width: 1280, height: 720, label: '720p' },
  { width: 1920, height: 1080, label: '1080p' },
];

export class AdaptiveResolution {
  private currentIndex = 1; // Start at 720p
  private readonly fpsMonitor: FPSMonitor;
  private checkCounter = 0;
  private readonly checkInterval = 60; // Check every 60 frames

  constructor(fpsMonitor: FPSMonitor) {
    this.fpsMonitor = fpsMonitor;
  }

  getCurrentResolution(): Resolution {
    return RESOLUTIONS[this.currentIndex];
  }

  checkAndAdjust(): { changed: boolean; resolution: Resolution } {
    this.checkCounter++;

    if (this.checkCounter < this.checkInterval) {
      return { changed: false, resolution: this.getCurrentResolution() };
    }

    this.checkCounter = 0;

    // Try to reduce resolution if FPS is too low
    if (this.fpsMonitor.shouldReduceResolution() && this.currentIndex > 0) {
      this.currentIndex--;
      console.log(`[AdaptiveRes] Reducing to ${this.getCurrentResolution().label}`);
      return { changed: true, resolution: this.getCurrentResolution() };
    }

    // Try to increase resolution if FPS is high enough
    if (
      this.fpsMonitor.shouldIncreaseResolution() &&
      this.currentIndex < RESOLUTIONS.length - 1
    ) {
      this.currentIndex++;
      console.log(`[AdaptiveRes] Increasing to ${this.getCurrentResolution().label}`);
      return { changed: true, resolution: this.getCurrentResolution() };
    }

    return { changed: false, resolution: this.getCurrentResolution() };
  }

  setResolution(index: number) {
    if (index >= 0 && index < RESOLUTIONS.length) {
      this.currentIndex = index;
    }
  }
}
