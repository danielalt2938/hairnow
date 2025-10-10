# How to Add a New Hair Style Overlay

This guide shows you how to add custom hair style overlays to the HairNow app.

## Overview

Each hair style consists of two PNG images with alpha transparency:

1. **Back Layer** - Hair that appears behind the face (back of head, sides)
2. **Front Layer** - Hair that appears in front of the face (bangs, front strands)

## Step-by-Step Guide

### 1. Create Your Style Assets

#### Requirements

- **Format**: PNG with alpha channel (transparency)
- **Resolution**: 1024x1024 pixels minimum (higher is better)
- **Content**:
  - Design hair as if worn by someone facing forward
  - Center the hair style in the canvas
  - Use alpha channel for smooth edges
  - Leave transparent areas where face/skin would be

#### Recommended Tools

- Adobe Photoshop
- GIMP (free)
- Procreate (iPad)
- Any graphics editor supporting PNG with alpha

#### Layer Guidelines

**Back Layer** (`{style_id}_back.png`):
- Hair that goes behind the face
- Bulk of the hairstyle
- Back of head, sides down to shoulders

**Front Layer** (`{style_id}_front.png`):
- Hair that covers parts of the face
- Bangs, front strands, wisps
- Will be occluded by face detection (won't cover eyes/nose/mouth unnaturally)

### 2. Name Your Files

Choose a unique ID for your style (lowercase, no spaces):

```
mystyle_back.png
mystyle_front.png
```

Examples:
- `curly_bob_back.png` / `curly_bob_front.png`
- `side_part_back.png` / `side_part_front.png`
- `messy_bun_back.png` / `messy_bun_front.png`

### 3. Add Files to Project

Place your PNG files in:

```
src/assets/styles/
```

Your directory should look like:

```
src/assets/styles/
  ├── mystyle_back.png
  ├── mystyle_front.png
  ├── README.md
  └── .gitkeep
```

### 4. Register the Style

Open `src/state/store.ts` and find the `STYLE_PRESETS` array (around line 30).

Add your new style entry:

```typescript
export const STYLE_PRESETS: HairStyle[] = [
  // ... existing styles ...

  {
    id: 'mystyle',              // Must match your filename prefix
    label: 'My Style',          // Display name in UI
    backAsset: 'mystyle_back.png',
    frontAsset: 'mystyle_front.png',
    defaultScale: 1.0,          // Scale multiplier (1.0 = normal size)
    defaultOffsetX: 0,          // Horizontal offset in pixels
    defaultOffsetY: 0,          // Vertical offset in pixels (negative = up)
  },
];
```

### 5. Adjust Default Positioning (Optional)

Fine-tune the default positioning parameters:

```typescript
{
  id: 'mystyle',
  label: 'My Style',
  backAsset: 'mystyle_back.png',
  frontAsset: 'mystyle_front.png',
  defaultScale: 1.1,          // 10% larger
  defaultOffsetX: 5,          // Shift 5px right
  defaultOffsetY: -15,        // Shift 15px up (toward forehead)
}
```

**Tips:**
- `defaultScale`: 0.8-1.2 typical range
  - < 1.0 = smaller
  - > 1.0 = larger
- `defaultOffsetX`: -50 to 50 typical range
  - Negative = left
  - Positive = right
- `defaultOffsetY`: -50 to 50 typical range
  - Negative = up (toward top of head)
  - Positive = down (toward chin)

### 6. Test Your Style

1. Rebuild the app:
   ```bash
   npx expo prebuild --clean
   npm run ios   # or npm run android
   ```

2. Open the app and go to **Styles** tab

3. Your new style should appear in the horizontal scroll list

4. Select it and use the **Fine-Tune Fit** controls to adjust:
   - Scale
   - Horizontal Offset
   - Vertical Offset

5. Enable **Colorize Style** to see how it looks with different hair colors

### 7. Optimize Performance (Optional)

If your PNG files are very large (>2MB each):

1. Compress them using tools like:
   - [TinyPNG](https://tinypng.com/)
   - [ImageOptim](https://imageoptim.com/)
   - Photoshop "Save for Web"

2. Target file sizes:
   - Back layer: < 1MB
   - Front layer: < 500KB

## Example Style Entry

Here's a complete example for a "Curtain Bangs" style:

```typescript
{
  id: 'curtain_bangs',
  label: 'Curtain Bangs',
  backAsset: 'curtain_bangs_back.png',
  frontAsset: 'curtain_bangs_front.png',
  defaultScale: 1.05,
  defaultOffsetX: 0,
  defaultOffsetY: -12,
}
```

File structure:
```
src/assets/styles/
  ├── curtain_bangs_back.png    (1024x1024, 800KB)
  ├── curtain_bangs_front.png   (1024x1024, 400KB)
  └── ...
```

## Design Tips

### Creating Realistic Overlays

1. **Use Reference Photos**
   - Find photos of the hairstyle from front view
   - Study how hair falls naturally

2. **Layer Separation**
   - Back: Everything that wouldn't cover the face
   - Front: Only the strands that would naturally fall over face

3. **Edge Quality**
   - Use soft brushes for hair edges
   - Vary opacity for wispy strands
   - Avoid hard cutouts

4. **Color Considerations**
   - Design in a neutral mid-tone color
   - Avoid pure black or white
   - The app will colorize it based on user selection

5. **Scale Appropriately**
   - Design for average head size
   - Users can adjust in-app
   - Test on various face shapes if possible

### Common Mistakes to Avoid

- ❌ Making files too large (>5MB)
- ❌ Hard edges without alpha feathering
- ❌ Including face/skin in the overlay
- ❌ Designing for only one specific face shape
- ❌ Using pure white/black (hard to colorize)

✅ Good practices:
- Use mid-tone browns/grays
- Soft, feathered edges
- Transparent where skin/face would be
- Test with multiple face photos
- Compress final PNGs

## Troubleshooting

### Style doesn't appear in app

- Check filenames match exactly (case-sensitive)
- Ensure files are in `src/assets/styles/`
- Rebuild app: `npx expo prebuild --clean`
- Check for typos in `store.ts`

### Style is misaligned

- Adjust `defaultOffsetY` (usually needs negative value)
- Adjust `defaultScale` (try 0.9-1.1 range first)
- Test on different device sizes

### Style looks pixelated

- Increase source image resolution (try 2048x2048)
- Ensure PNG is not over-compressed
- Check device is using correct texture filtering

### Colorization looks wrong

- Use mid-tone gray/brown as base color
- Avoid pure black (use #3a3a3a instead)
- Avoid pure white (use #e8e8e8 instead)
- Check HSL values in Photoshop

## Advanced: Custom Occlusion

By default, the front layer is occluded by the detected face area. To customize:

1. Edit `src/render/transform.ts`
2. Modify `getLandmarksToFacePolygon()` to change occlusion shape
3. Adjust landmark indices for different face boundaries

## Need Help?

- Check existing style definitions in `src/state/store.ts`
- Review sample PNGs (once added)
- See `src/assets/styles/README.md` for technical details

Happy styling! 💇‍♀️
