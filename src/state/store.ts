import { create } from 'zustand';

export interface ColorState {
  h: number; // 0-360
  s: number; // 0-100
  l: number; // 0-100
}

export interface HairColor extends ColorState {
  name: string;
  rgb: string;
}

export const COLOR_PRESETS: HairColor[] = [
  { name: 'Platinum Blonde', h: 60, s: 15, l: 90, rgb: 'rgb(240, 237, 215)' },
  { name: 'Golden Blonde', h: 45, s: 70, l: 65, rgb: 'rgb(218, 179, 92)' },
  { name: 'Auburn', h: 20, s: 65, l: 45, rgb: 'rgb(165, 82, 42)' },
  { name: 'Chestnut', h: 25, s: 50, l: 35, rgb: 'rgb(107, 68, 35)' },
  { name: 'Burgundy', h: 350, s: 60, l: 30, rgb: 'rgb(122, 31, 47)' },
  { name: 'Rose Gold', h: 15, s: 55, l: 70, rgb: 'rgb(204, 143, 122)' },
  { name: 'Violet', h: 280, s: 50, l: 45, rgb: 'rgb(128, 57, 128)' },
  { name: 'Teal', h: 180, s: 60, l: 40, rgb: 'rgb(41, 102, 102)' },
];

export interface HairStyle {
  id: string;
  label: string;
  backAsset: string;
  frontAsset: string;
  defaultScale: number;
  defaultOffsetX: number;
  defaultOffsetY: number;
}

export const STYLE_PRESETS: HairStyle[] = [
  {
    id: 'bangs',
    label: 'Bangs',
    backAsset: 'bangs_back.png',
    frontAsset: 'bangs_front.png',
    defaultScale: 1.0,
    defaultOffsetX: 0,
    defaultOffsetY: -20,
  },
  {
    id: 'bob',
    label: 'Bob',
    backAsset: 'bob_back.png',
    frontAsset: 'bob_front.png',
    defaultScale: 1.1,
    defaultOffsetX: 0,
    defaultOffsetY: 0,
  },
  {
    id: 'long_wavy',
    label: 'Long Wavy',
    backAsset: 'long_back.png',
    frontAsset: 'long_front.png',
    defaultScale: 1.2,
    defaultOffsetX: 0,
    defaultOffsetY: 10,
  },
  {
    id: 'pixie',
    label: 'Pixie',
    backAsset: 'pixie_back.png',
    frontAsset: 'pixie_front.png',
    defaultScale: 0.95,
    defaultOffsetX: 0,
    defaultOffsetY: -15,
  },
];

export type AppMode = 'color' | 'style';

interface AppState {
  // Mode
  mode: AppMode;
  setMode: (mode: AppMode) => void;

  // Camera
  cameraEnabled: boolean;
  setCameraEnabled: (enabled: boolean) => void;

  // Color settings
  currentColor: ColorState;
  setCurrentColor: (color: ColorState) => void;
  setColorFromPreset: (preset: HairColor) => void;

  // Ombre
  ombreEnabled: boolean;
  setOmbreEnabled: (enabled: boolean) => void;
  ombreRootColor: ColorState;
  ombreTipColor: ColorState;
  setOmbreRootColor: (color: ColorState) => void;
  setOmbreTipColor: (color: ColorState) => void;

  // Strength
  colorStrength: number; // 0-1
  setColorStrength: (strength: number) => void;

  // Style settings
  selectedStyleId: string | null;
  setSelectedStyleId: (id: string | null) => void;
  styleColorizeEnabled: boolean;
  setStyleColorizeEnabled: (enabled: boolean) => void;
  styleStrength: number; // 0-1
  setStyleStrength: (strength: number) => void;

  // Style adjustments
  styleScaleAdjust: number; // multiplier, default 1.0
  styleOffsetXAdjust: number; // pixels
  styleOffsetYAdjust: number; // pixels
  setStyleScaleAdjust: (scale: number) => void;
  setStyleOffsetXAdjust: (offset: number) => void;
  setStyleOffsetYAdjust: (offset: number) => void;

  // UI
  showBeforeAfter: boolean;
  setShowBeforeAfter: (show: boolean) => void;
  showDebug: boolean;
  setShowDebug: (show: boolean) => void;

  // First run
  hasSeenTips: boolean;
  setHasSeenTips: (seen: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Mode
  mode: 'color',
  setMode: (mode) => set({ mode }),

  // Camera
  cameraEnabled: true,
  setCameraEnabled: (enabled) => set({ cameraEnabled: enabled }),

  // Color settings
  currentColor: COLOR_PRESETS[1], // Golden Blonde
  setCurrentColor: (color) => set({ currentColor: color }),
  setColorFromPreset: (preset) =>
    set({ currentColor: { h: preset.h, s: preset.s, l: preset.l } }),

  // Ombre
  ombreEnabled: false,
  setOmbreEnabled: (enabled) => set({ ombreEnabled: enabled }),
  ombreRootColor: COLOR_PRESETS[3], // Chestnut
  ombreTipColor: COLOR_PRESETS[1], // Golden Blonde
  setOmbreRootColor: (color) => set({ ombreRootColor: color }),
  setOmbreTipColor: (color) => set({ ombreTipColor: color }),

  // Strength
  colorStrength: 0.7,
  setColorStrength: (strength) => set({ colorStrength: strength }),

  // Style settings
  selectedStyleId: null,
  setSelectedStyleId: (id) => set({ selectedStyleId: id }),
  styleColorizeEnabled: false,
  setStyleColorizeEnabled: (enabled) => set({ styleColorizeEnabled: enabled }),
  styleStrength: 0.9,
  setStyleStrength: (strength) => set({ styleStrength: strength }),

  // Style adjustments
  styleScaleAdjust: 1.0,
  styleOffsetXAdjust: 0,
  styleOffsetYAdjust: 0,
  setStyleScaleAdjust: (scale) => set({ styleScaleAdjust: scale }),
  setStyleOffsetXAdjust: (offset) => set({ styleOffsetXAdjust: offset }),
  setStyleOffsetYAdjust: (offset) => set({ styleOffsetYAdjust: offset }),

  // UI
  showBeforeAfter: false,
  setShowBeforeAfter: (show) => set({ showBeforeAfter: show }),
  showDebug: __DEV__,
  setShowDebug: (show) => set({ showDebug: show }),

  // First run
  hasSeenTips: false,
  setHasSeenTips: (seen) => set({ hasSeenTips: seen }),
}));
