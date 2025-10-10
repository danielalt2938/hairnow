# HairNow - Quick Start Guide

Get the app running in 5 minutes.

## Prerequisites

- Node.js 18+
- iOS: Xcode 14+ & iOS device/simulator
- Android: Android Studio & Android device/emulator

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Create Placeholder Assets

The app needs a few image assets to build. Create simple placeholders:

### App Icon (1024x1024)

Create a simple colored square as `assets/icon.png`:

```bash
# Using ImageMagick (if installed)
convert -size 1024x1024 xc:#8B5CF6 assets/icon.png

# Or download a placeholder from:
# https://via.placeholder.com/1024/8B5CF6/FFFFFF?text=HairNow
```

### Adaptive Icon (1024x1024)

```bash
cp assets/icon.png assets/adaptive-icon.png
```

### Splash Screen (2048x2048)

```bash
# Using ImageMagick
convert -size 2048x2048 xc:#111827 assets/splash.png

# Or download:
# https://via.placeholder.com/2048/111827/FFFFFF?text=HairNow
```

### Favicon (48x48)

```bash
convert -size 48x48 xc:#8B5CF6 assets/favicon.png
```

## Step 3: Prebuild Native Projects

```bash
npx expo prebuild
```

This generates the `ios/` and `android/` directories.

## Step 4: Run the App

### iOS

```bash
npm run ios
```

Or open in Xcode:
```bash
open ios/Hairnow.xcworkspace
```

### Android

```bash
npm run android
```

Or open in Android Studio:
```bash
studio android/
```

## Step 5: Test Basic Functionality

1. **Grant camera permission** when prompted
2. **See the camera preview** (currently shows placeholder video)
3. **Switch between Color and Styles tabs**
4. **Adjust color controls** (HSL sliders, strength)
5. **Try style selection** (shows placeholder style cards)

## What Works vs. What's Stubbed

### ✅ Working

- App structure and navigation
- UI controls (sliders, tabs, buttons)
- State management (Zustand store)
- WebGL shader compilation
- FPS monitoring

### ⚠️ Needs Setup

- **ML Models**: Download and place TensorFlow.js models (see README.md)
- **Camera Integration**: Implement frame capture from expo-camera
- **Hair Style Assets**: Add PNG overlay files (see ADDING_STYLES.md)
- **App Icons**: Replace placeholder icons with custom designs

## Next Steps

### Add ML Models

1. Download or convert TFJS models for:
   - Hair segmentation (BiSeNet or similar)
   - Face landmarks (MediaPipe FaceMesh)

2. Place in:
   ```
   assets/models/hair_segmentation/model.json
   assets/models/face_landmarks/model.json
   ```

3. Update paths in `src/components/CameraView.tsx`

See full [README.md](README.md) for detailed instructions.

### Add Hair Style Overlays

1. Create PNG files with alpha transparency
2. Place in `src/assets/styles/`
3. Update `STYLE_PRESETS` in `src/state/store.ts`

See [ADDING_STYLES.md](ADDING_STYLES.md) for step-by-step guide.

## Troubleshooting

### "Cannot find module 'expo'"

```bash
rm -rf node_modules package-lock.json
npm install
```

### "No bundle URL present"

```bash
npm start --clear
# In another terminal:
npm run ios
```

### "Build failed"

```bash
npx expo prebuild --clean
npm run ios
```

### Camera not showing

1. Check permissions in Settings > App > Permissions
2. Verify `expo-camera` is installed
3. Check console logs for errors

## Development Tips

1. **Use Debug Overlay**: Shows FPS and performance metrics (dev builds only)
2. **Hot Reload**: Edit code and see changes instantly
3. **Remote Debugging**: Shake device → "Debug" for Chrome DevTools
4. **Logs**: Use `console.log()` - visible in terminal where you ran `npm start`

## Running Tests

```bash
# Unit tests
npm test

# Type checking
npm run type-check

# Linting
npm run lint
```

## Need Help?

- Check [README.md](README.md) for full documentation
- Review [ADDING_STYLES.md](ADDING_STYLES.md) for style overlay guide
- See example code in `src/` directory
- Check `src/state/store.ts` for app configuration

Happy coding! 🎨💇‍♀️
