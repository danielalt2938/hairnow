# Assets Directory

## Required App Assets

Place the following image files in this directory:

### Icons
- **icon.png** - 1024x1024px app icon
- **adaptive-icon.png** - 1024x1024px Android adaptive icon (foreground)
- **favicon.png** - 48x48px web favicon

### Splash Screen
- **splash.png** - 2048x2048px splash screen image

## Quick Setup

If you don't have custom assets yet, you can generate placeholder icons:

```bash
# Install expo icon/splash generator
npm install -g sharp-cli

# Generate placeholder icon (create a simple colored square)
# Or use online tools like:
# - https://www.appicon.co/
# - https://icon.kitchen/
```

## Asset Requirements

- All images should be PNG format
- Use transparent backgrounds where appropriate
- Follow platform guidelines for safe areas
- Icons should work on both light and dark backgrounds

## Generating Assets

The easiest way to generate all required assets:

1. Create a single 1024x1024px master icon
2. Place it as `icon.png`
3. Run: `npx expo prebuild` - Expo will generate platform-specific assets

For splash screen:
1. Create a 2048x2048px image
2. Place your logo/brand in the center (safe area: 1000x1000px)
3. Use solid background color matching your brand
