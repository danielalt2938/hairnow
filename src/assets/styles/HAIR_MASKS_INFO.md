# Hair Mask Overlay System

This directory contains hair style overlay assets for the HairNow app. These overlays are applied on top of the user's camera feed to simulate different hairstyles.

## How Hair Masks Work

Hair masks in HairNow use a two-layer system:

1. **Back Layer**: Rendered behind the user's face (for hair that falls behind the head)
2. **Front Layer**: Rendered in front of the user's face (for bangs, front pieces)

The system uses MediaPipe face landmarks to position and scale the overlays correctly on the user's head.

## Current Example Masks

### 1. Simple Gradient Mask (Default)
- **Type**: Algorithmic (no asset files)
- **Description**: Color-based detection that applies color to the top 60-70% of the frame
- **Best for**: Testing and quick demos
- **Limitations**: Not precise, doesn't follow actual hair

### 2. MediaPipe-Enhanced Mask (Active on Web)
- **Type**: Algorithmic with face detection
- **Description**: Uses face landmarks to detect the forehead/hair boundary and applies color more precisely
- **Best for**: Real-time hair coloring on actual hair
- **Requires**: MediaPipe FaceMesh loaded successfully

## Creating Custom Hair Overlays

To add new hair style overlays, you'll need:

### File Requirements:
- **Back overlay**: PNG with transparency (e.g., `bob_back.png`)
- **Front overlay**: PNG with transparency (e.g., `bob_front.png`)
- **Resolution**: 1024x1024 or higher for best quality
- **Format**: RGBA PNG with alpha channel for transparency

### Adding a New Style:

1. Create your hair overlay images (back and front)
2. Place them in this directory (`src/assets/styles/`)
3. Update `src/state/store.ts` STYLE_PRESETS array:

```typescript
{
  id: 'your_style',
  label: 'Your Style Name',
  backAsset: 'your_style_back.png',
  frontAsset: 'your_style_front.png',
  defaultScale: 1.0,
  defaultOffsetX: 0,
  defaultOffsetY: 0,
}
```

## Current Implementation Status

### ✅ Working Now:
- Live camera feed with GL rendering
- MediaPipe face landmarks detection (web only)
- Color-based hair segmentation with MediaPipe enhancement
- Real-time hair color application (17 color presets)
- Ombre effects (gradient from root to tip)
- HSL color controls
- Strength/opacity control

### 🚧 Ready for Assets:
- Hair style overlay system (code ready, needs PNG assets)
- Style positioning and scaling
- Style colorization (apply selected color to overlay)

### 📝 To Add Visual Overlays:
1. Design or source hair overlay PNGs
2. Place in this directory
3. Update STYLE_PRESETS in store.ts
4. Test positioning with MediaPipe landmarks

## Example Hair Styles to Create

Popular styles that work well as overlays:
- **Bangs**: Side-swept, blunt, wispy, curtain
- **Bob**: Classic bob, A-line bob, inverted bob
- **Long hair**: Straight, wavy, curly
- **Short styles**: Pixie, undercut, shag
- **Special**: Braids, updos, ponytails

## Technical Notes

### Positioning System:
- Overlays are positioned relative to face landmarks (forehead point)
- Scale is calculated based on eye distance
- Rotation follows head tilt (roll angle)

### Performance:
- Hair color effects: ~10 FPS on mobile (capture limited)
- GL rendering: 60 FPS
- MediaPipe detection: ~30 FPS
- Overall target: 20-30 FPS with full pipeline

### Future Enhancements:
- AR hair try-on with real-time style overlay
- Hair texture simulation
- Lighting-aware rendering
- Hair physics simulation
- Save/share styled photos

---

**Note**: Currently the app uses algorithmic masks (no PNG assets). Add PNG overlays to enable the full AR try-on experience with different hairstyles!
