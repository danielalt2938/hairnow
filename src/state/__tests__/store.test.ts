import { useAppStore, COLOR_PRESETS, STYLE_PRESETS } from '../store';

describe('App Store', () => {
  beforeEach(() => {
    // Reset store to initial state
    useAppStore.setState({
      mode: 'color',
      cameraEnabled: true,
      currentColor: COLOR_PRESETS[1],
      ombreEnabled: false,
      colorStrength: 0.7,
      selectedStyleId: null,
      styleColorizeEnabled: false,
      styleStrength: 0.9,
      styleScaleAdjust: 1.0,
      styleOffsetXAdjust: 0,
      styleOffsetYAdjust: 0,
      showBeforeAfter: false,
      showDebug: false,
      hasSeenTips: false,
    });
  });

  it('should initialize with correct defaults', () => {
    const state = useAppStore.getState();

    expect(state.mode).toBe('color');
    expect(state.cameraEnabled).toBe(true);
    expect(state.colorStrength).toBe(0.7);
  });

  it('should switch modes', () => {
    const { setMode } = useAppStore.getState();

    setMode('style');
    expect(useAppStore.getState().mode).toBe('style');

    setMode('color');
    expect(useAppStore.getState().mode).toBe('color');
  });

  it('should update color from preset', () => {
    const { setColorFromPreset } = useAppStore.getState();
    const preset = COLOR_PRESETS[3]; // Chestnut

    setColorFromPreset(preset);

    const state = useAppStore.getState();
    expect(state.currentColor.h).toBe(preset.h);
    expect(state.currentColor.s).toBe(preset.s);
    expect(state.currentColor.l).toBe(preset.l);
  });

  it('should toggle ombre mode', () => {
    const { setOmbreEnabled } = useAppStore.getState();

    expect(useAppStore.getState().ombreEnabled).toBe(false);

    setOmbreEnabled(true);
    expect(useAppStore.getState().ombreEnabled).toBe(true);

    setOmbreEnabled(false);
    expect(useAppStore.getState().ombreEnabled).toBe(false);
  });

  it('should update color strength', () => {
    const { setColorStrength } = useAppStore.getState();

    setColorStrength(0.5);
    expect(useAppStore.getState().colorStrength).toBe(0.5);

    setColorStrength(1.0);
    expect(useAppStore.getState().colorStrength).toBe(1.0);
  });

  it('should select style', () => {
    const { setSelectedStyleId } = useAppStore.getState();
    const styleId = STYLE_PRESETS[0].id;

    setSelectedStyleId(styleId);
    expect(useAppStore.getState().selectedStyleId).toBe(styleId);

    setSelectedStyleId(null);
    expect(useAppStore.getState().selectedStyleId).toBeNull();
  });

  it('should adjust style transform', () => {
    const { setStyleScaleAdjust, setStyleOffsetXAdjust, setStyleOffsetYAdjust } =
      useAppStore.getState();

    setStyleScaleAdjust(1.2);
    setStyleOffsetXAdjust(10);
    setStyleOffsetYAdjust(-5);

    const state = useAppStore.getState();
    expect(state.styleScaleAdjust).toBe(1.2);
    expect(state.styleOffsetXAdjust).toBe(10);
    expect(state.styleOffsetYAdjust).toBe(-5);
  });

  it('should toggle camera', () => {
    const { setCameraEnabled } = useAppStore.getState();

    setCameraEnabled(false);
    expect(useAppStore.getState().cameraEnabled).toBe(false);

    setCameraEnabled(true);
    expect(useAppStore.getState().cameraEnabled).toBe(true);
  });

  it('should toggle before/after', () => {
    const { setShowBeforeAfter } = useAppStore.getState();

    setShowBeforeAfter(true);
    expect(useAppStore.getState().showBeforeAfter).toBe(true);

    setShowBeforeAfter(false);
    expect(useAppStore.getState().showBeforeAfter).toBe(false);
  });
});

describe('Color Presets', () => {
  it('should have valid HSL values', () => {
    COLOR_PRESETS.forEach((preset) => {
      expect(preset.h).toBeGreaterThanOrEqual(0);
      expect(preset.h).toBeLessThanOrEqual(360);
      expect(preset.s).toBeGreaterThanOrEqual(0);
      expect(preset.s).toBeLessThanOrEqual(100);
      expect(preset.l).toBeGreaterThanOrEqual(0);
      expect(preset.l).toBeLessThanOrEqual(100);
    });
  });

  it('should have unique names', () => {
    const names = COLOR_PRESETS.map((p) => p.name);
    const uniqueNames = new Set(names);
    expect(uniqueNames.size).toBe(names.length);
  });
});

describe('Style Presets', () => {
  it('should have unique IDs', () => {
    const ids = STYLE_PRESETS.map((s) => s.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it('should have valid asset paths', () => {
    STYLE_PRESETS.forEach((style) => {
      expect(style.backAsset).toContain('.png');
      expect(style.frontAsset).toContain('.png');
      expect(style.backAsset).toContain(style.id);
      expect(style.frontAsset).toContain(style.id);
    });
  });

  it('should have reasonable default values', () => {
    STYLE_PRESETS.forEach((style) => {
      expect(style.defaultScale).toBeGreaterThan(0);
      expect(style.defaultScale).toBeLessThan(2);
      expect(Math.abs(style.defaultOffsetX)).toBeLessThan(100);
      expect(Math.abs(style.defaultOffsetY)).toBeLessThan(100);
    });
  });
});
