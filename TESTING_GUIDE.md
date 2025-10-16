# HairNow - Testing Guide

## 🚀 Quick Start Testing

The live hair coloring AR feature is **fully implemented** and ready to test!

### Run on Device

```bash
# iOS (Simulator won't work - needs real camera)
npx expo prebuild
npm run ios -- --device

# Android
npx expo prebuild
npm run android

# Or use Expo Go for quick testing (may have limitations)
npm start
# Scan QR code with Expo Go app
```

## 📋 Test Checklist

### ✅ Basic Functionality
- [ ] App launches successfully
- [ ] Camera permission granted
- [ ] Front camera activates
- [ ] You see yourself on screen
- [ ] FPS counter appears (top-right)

### ✅ Hair Coloring
- [ ] Hair is detected (look for color overlay on dark hair)
- [ ] Color changes when adjusting sliders
- [ ] All 8 presets work (Platinum, Rose Gold, etc.)
- [ ] Strength slider controls intensity (0-100%)
- [ ] Before/After button shows comparison

### ✅ Ombre Mode
- [ ] Enable ombre toggle
- [ ] Root color slider changes top color
- [ ] Tip color slider changes bottom color
- [ ] Gradient flows smoothly from roots to tips

### ✅ Performance
- [ ] FPS counter shows ~8-12 FPS (expected)
- [ ] No major lag or freezing
- [ ] Smooth color transitions

## 🐛 Troubleshooting

### Issue: Black screen
**Fix:** Check camera permissions in Settings → HairNow

### Issue: No hair detected
**Fix:**
- Make sure you have darker hair (algorithm detects dark pixels)
- Test in good lighting
- Position face in upper portion of screen

### Issue: Low FPS (< 5 FPS)
**Fix:**
- Close other apps
- Restart the app
- If persists, we may need Option B optimization

### Issue: App crashes on launch
**Fix:**
```bash
# Clean rebuild
npx expo prebuild --clean
npm run ios -- --device  # or android
```

### Issue: Web APIs not working on native
**STATUS:** ✅ **FIXED!** The app now uses Platform-specific code.

- Web: Uses window.Image and canvas APIs
- Mobile: Uses expo-gl Asset and texImage2DAsync

If you still see these errors, try:
```bash
npx expo prebuild --clean
npm install
npm run ios -- --device  # or android
```

## 🎨 How It Works

### On Web:
1. **Frame Capture:** Camera takes photos every 100ms (~10 FPS)
2. **Hair Detection:** Color-based algorithm detects dark pixels (hair)
3. **GL Rendering:** WebGL shaders apply HSL color transform
4. **Display:** Live video with hair color overlay

### On Mobile (iOS/Android):
1. **Frame Capture:** Camera takes photos every 100ms (~10 FPS)
2. **Hair Detection:** Simple gradient mask (top 60% of screen)
3. **GL Rendering:** WebGL shaders apply HSL color transform
4. **Display:** Live video with color overlay

**Note:** Mobile uses simplified detection for compatibility. For advanced detection, see MOBILE_COMPATIBILITY.md

## 📊 Expected Performance

- **Frame Rate:** ~10 FPS (limited by photo capture)
- **Hair Detection:** Basic color-based (works on darker hair)
- **Rendering:** 60 FPS (GL is very fast, bottleneck is capture)

## 🎯 Testing Tips

### Best Results:
- ✅ Test with darker hair (brown, black)
- ✅ Good, even lighting
- ✅ Face in upper half of screen
- ✅ Keep phone steady

### May Not Work Well:
- ❌ Very light blonde hair (algorithm targets dark pixels)
- ❌ Low light conditions
- ❌ Strong backlighting
- ❌ Rapid head movements

## 🔧 Next Steps After Testing

### If it works great:
1. Test all 8 color presets
2. Try ombre with different combinations
3. Adjust strength slider to find sweet spot
4. Take some screenshots to share!

### If FPS is too low:
We can upgrade to Option B (direct camera texture) for 25-30 FPS

### If hair detection is inaccurate:
We can add ML-based segmentation model

### If you want style overlays:
We can integrate MediaPipe FaceMesh for bangs/wigs

## 📝 Feedback

After testing, please note:
- FPS you're seeing
- Hair detection accuracy
- Any errors or crashes
- What works well
- What needs improvement

This will help prioritize next optimizations!

## 🎉 Have Fun!

Try all the colors, experiment with ombre, and see yourself with different hair colors in real-time!
