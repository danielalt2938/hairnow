# Hair Style Overlay Assets

This directory contains PNG assets for hair style overlays.

## Required Files

Each style needs two PNG files with alpha transparency:

- `{style}_back.png` - Back layer (rendered behind the video)
- `{style}_front.png` - Front layer (rendered in front of video with face occlusion)

## Current Styles

Based on STYLE_PRESETS in `src/state/store.ts`:

1. **Bangs**
   - `bangs_back.png`
   - `bangs_front.png`

2. **Bob**
   - `bob_back.png`
   - `bob_front.png`

3. **Long Wavy**
   - `long_back.png`
   - `long_front.png`

4. **Pixie**
   - `pixie_back.png`
   - `pixie_front.png`

## Asset Requirements

- **Format**: PNG with alpha channel
- **Resolution**: 1024x1024 or higher recommended
- **Transparency**: Use alpha channel for hair edges
- **Positioning**: Assets should be centered, positioned as if worn by a face looking straight ahead
- **Scale**: Design for average head size; in-app scaling will adjust

## Creating New Overlays

To add a new style:

1. Create the two PNG files (`{id}_back.png`, `{id}_front.png`)
2. Place them in this directory
3. Add an entry to `STYLE_PRESETS` in `src/state/store.ts`:

```typescript
{
  id: 'your_style_id',
  label: 'Style Name',
  backAsset: 'your_style_id_back.png',
  frontAsset: 'your_style_id_front.png',
  defaultScale: 1.0,      // Adjust as needed
  defaultOffsetX: 0,      // Horizontal offset in pixels
  defaultOffsetY: 0,      // Vertical offset in pixels
}
```

## Notes

- The back layer is rendered first (behind the real video)
- The front layer is rendered on top with face occlusion applied
- Users can fine-tune position and scale in the app
- Alpha blending is used for smooth edges
