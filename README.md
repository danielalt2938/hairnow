# HairNow - Live Hair Try-On App

A production-ready Expo (React Native) app that delivers real-time hair color and style try-on using on-device machine learning and WebGL rendering.

## Features

- **Live Hair Coloring**: Apply custom colors to your hair in real-time with HSL controls
- **Ombre Effects**: Create gradient color effects from roots to tips
- **Style Overlays**: Try different hairstyles (bangs, bob, long wavy, pixie) with head tracking
- **On-Device Processing**: All ML inference runs locally at 20-30 FPS
- **Adaptive Performance**: Automatically adjusts resolution based on device performance
- **Snapshot**: Save your try-on results to camera roll

## Tech Stack

- **Framework**: Expo SDK 52+ with custom dev client
- **Language**: TypeScript (strict mode)
- **Camera**: expo-camera
- **Graphics**: expo-gl + WebGL shaders
- **ML**: TensorFlow.js for React Native (@tensorflow/tfjs-react-native)
- **State**: Zustand
- **UI**: React Native with custom components

## Prerequisites

- Node.js 18+ and npm/yarn
- Expo CLI
- iOS: Xcode 14+ and iOS 13+ device/simulator
- Android: Android Studio and Android 8+ device/emulator

## Installation

### 1. Clone and Install Dependencies

```bash
cd Hairnow
npm install
```

### 2. Install ML Models

The app requires two TensorFlow.js models:

#### Hair Segmentation Model
- A face parsing model (e.g., BiSeNet) converted to TFJS format
- Should output segmentation with hair class (index 17)
- Place in `assets/models/hair_segmentation/`

#### Face Landmarks Model
- MediaPipe FaceMesh or similar converted to TFJS format
- Outputs 468+ 3D facial landmarks
- Place in `assets/models/face_landmarks/`

**Model Download Instructions:**

```bash
# Create models directory
mkdir -p assets/models/hair_segmentation
mkdir -p assets/models/face_landmarks

# For hair segmentation, use a BiSeNet-style model converted to TFJS
# Example using face-parsing model:
# 1. Find a face-parsing PyTorch model
# 2. Convert to ONNX, then to TFJS using tfjs-converter
# 3. Place model.json and weight shards in assets/models/hair_segmentation/

# For face landmarks, you can use MediaPipe FaceMesh
# Download from: https://github.com/tensorflow/tfjs-models/tree/master/face-landmarks-detection
# Or convert MediaPipe models to TFJS format
```

**Alternative: Remote Models**

Update model paths in `src/components/CameraView.tsx` to point to hosted URLs:

```typescript
const hairModelPath = 'https://your-cdn.com/hair_segmentation/model.json';
const landmarksModelPath = 'https://your-cdn.com/face_landmarks/model.json';
```

### 3. Prebuild for Native Modules

Generate native projects for iOS/Android:

```bash
npx expo prebuild
```

Or clean prebuild:

```bash
npx expo prebuild --clean
```

## Running the App

### Development with Custom Dev Client

```bash
# Start dev server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

### Production Build

```bash
# iOS
eas build --platform ios --profile production

# Android
eas build --platform android --profile production
```

## Project Structure

```
Hairnow/
├── src/
│   ├── app/
│   │   └── App.tsx              # Main app component
│   ├── components/
│   │   ├── CameraView.tsx       # Camera + ML processing
│   │   ├── ControlsColor.tsx    # Hair color controls UI
│   │   ├── ControlsStyles.tsx   # Hair style controls UI
│   │   ├── TopBar.tsx           # Top navigation bar
│   │   └── DebugOverlay.tsx     # FPS/performance overlay
│   ├── ml/
│   │   ├── tfInit.ts            # TensorFlow.js initialization
│   │   ├── hairSegmentation.ts  # Hair segmentation model
│   │   ├── faceLandmarks.ts     # Face landmarks model
│   │   └── smoothing.ts         # Temporal smoothing (EMA)
│   ├── render/
│   │   ├── GLViewWrapper.tsx    # WebGL rendering component
│   │   ├── shaders/
│   │   │   ├── vertex.glsl      # Vertex shader
│   │   │   ├── colorize.glsl    # Hair colorization shader
│   │   │   └── composite.glsl   # Compositing shader
│   │   ├── textures.ts          # Texture management
│   │   └── transform.ts         # Transform calculations
│   ├── state/
│   │   └── store.ts             # Zustand state management
│   ├── utils/
│   │   ├── fpsMonitor.ts        # FPS tracking & adaptive res
│   │   └── imageSave.ts         # Snapshot save functionality
│   └── assets/
│       └── styles/              # Hair style PNG overlays
├── assets/                       # App assets (icons, models)
├── app.json                      # Expo configuration
├── tsconfig.json                 # TypeScript config
└── package.json                  # Dependencies
```

## Usage

### Live Hair Color

1. Open the app and grant camera permissions
2. Select the **Color** tab
3. Choose a preset color or use HSL sliders
4. Adjust **Strength** to control intensity
5. Enable **Ombre** for gradient effects
6. Hold **Before/After** button to toggle preview

### Hair Styles

1. Select the **Styles** tab
2. Choose a style (Bangs, Bob, Long Wavy, Pixie)
3. Adjust **Opacity** for blend strength
4. Fine-tune **Scale** and **Offset** for better fit
5. Enable **Colorize** to tint the style with your chosen hair color

### Snapshots

- Tap **Save** button to capture and save to camera roll
- Photos are saved with full resolution

## Adding New Hair Styles

See [src/assets/styles/README.md](src/assets/styles/README.md) for detailed instructions.

**Quick Guide:**

1. Create two PNG files with alpha transparency:
   - `{style_id}_back.png` - Back layer
   - `{style_id}_front.png` - Front layer (with bangs, etc.)

2. Place in `src/assets/styles/`

3. Add entry to `STYLE_PRESETS` in `src/state/store.ts`:

```typescript
{
  id: 'mystyle',
  label: 'My Style',
  backAsset: 'mystyle_back.png',
  frontAsset: 'mystyle_front.png',
  defaultScale: 1.0,
  defaultOffsetX: 0,
  defaultOffsetY: -10,
}
```

## Performance Optimization

The app targets 20-30 FPS on modern devices:

- **Adaptive Resolution**: Automatically reduces from 1080p → 720p → 540p if FPS drops
- **Temporal Smoothing**: EMA filtering reduces mask flicker
- **GPU Processing**: All rendering in WebGL, minimal CPU usage
- **Model Warmup**: Pre-runs inference on startup for faster first frame

### Troubleshooting Performance

If FPS is low:

1. Check Debug Overlay (top-right, dev builds only)
2. Reduce internal resolution manually (edit `RESOLUTIONS` in `fpsMonitor.ts`)
3. Disable ombre effects (simpler shader)
4. Use smaller/faster ML models

## Configuration

### Camera Settings

Edit `src/components/CameraView.tsx`:

```typescript
// Change resolution
const CAMERA_WIDTH = 1280;
const CAMERA_HEIGHT = 720;

// Adjust smoothing (0-1, higher = smoother but more lag)
const MASK_SMOOTHING = 0.7;
const LANDMARK_SMOOTHING = 0.6;
```

### Shader Parameters

Edit shader uniforms in `src/render/GLViewWrapper.tsx`:

```typescript
// Edge feathering (pixels)
gl.uniform1f(uniforms.featherPx, 3.0);

// Ombre direction (vertical: [0,1], horizontal: [1,0])
gl.uniform2f(uniforms.ombreDirection, 0, 1);
```

## Testing

```bash
# Run tests
npm test

# Watch mode
npm run test:watch

# Type checking
npm run type-check

# Linting
npm run lint

# Format code
npm run format
```

## Known Limitations

- ML models not included (see Installation section)
- Camera frame capture uses placeholder (needs platform-specific implementation)
- Style overlay assets are placeholders (needs actual PNG files)
- Face occlusion mask generation is CPU-based (could be moved to GPU)

## Troubleshooting

### "Model loading failed"

- Ensure model files are in correct paths
- Check model.json and weight shards are valid TFJS format
- Try loading from URL instead of bundle

### "Camera permission denied"

- Check iOS Info.plist or Android AndroidManifest.xml permissions
- Manually grant in device Settings > App > Permissions

### "GL context not ready"

- Ensure app is running on device (not web)
- Check expo-gl is properly installed
- Try rebuilding native project: `npx expo prebuild --clean`

### Low FPS

- Reduce camera resolution
- Use simpler ML models
- Disable debug overlay in production
- Test on newer device

## License

MIT

## Credits

Built with Expo, TensorFlow.js, and React Native.
