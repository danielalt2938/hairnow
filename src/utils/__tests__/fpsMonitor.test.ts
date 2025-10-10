import { FPSMonitor, AdaptiveResolution, RESOLUTIONS } from '../fpsMonitor';

describe('FPSMonitor', () => {
  let monitor: FPSMonitor;

  beforeEach(() => {
    monitor = new FPSMonitor();
  });

  it('should initialize with zero FPS', () => {
    const fps = monitor.getFPS();
    expect(fps.current).toBe(0);
    expect(fps.average).toBe(0);
  });

  it('should record frame times', () => {
    monitor.recordFrame();
    monitor.recordFrame();

    const fps = monitor.getFPS();
    expect(fps.current).toBeGreaterThan(0);
  });

  it('should calculate average FPS', () => {
    // Simulate 60 FPS (16.67ms per frame)
    for (let i = 0; i < 10; i++) {
      monitor.recordFrame();
    }

    const fps = monitor.getFPS();
    expect(fps.average).toBeGreaterThan(0);
  });

  it('should reset metrics', () => {
    monitor.recordFrame();
    monitor.recordFrame();

    monitor.reset();

    const fps = monitor.getFPS();
    expect(fps.current).toBe(0);
    expect(fps.average).toBe(0);
  });
});

describe('AdaptiveResolution', () => {
  let monitor: FPSMonitor;
  let adaptive: AdaptiveResolution;

  beforeEach(() => {
    monitor = new FPSMonitor();
    adaptive = new AdaptiveResolution(monitor);
  });

  it('should start at 720p', () => {
    const res = adaptive.getCurrentResolution();
    expect(res.label).toBe('720p');
    expect(res.width).toBe(1280);
    expect(res.height).toBe(720);
  });

  it('should set resolution by index', () => {
    adaptive.setResolution(0); // 540p
    const res = adaptive.getCurrentResolution();
    expect(res.label).toBe('540p');
  });

  it('should not exceed resolution bounds', () => {
    adaptive.setResolution(999);
    const res = adaptive.getCurrentResolution();
    expect(res.label).toBe('720p'); // Should stay at max valid index
  });
});
