# Testing Instructions - HairNow with MediaPipe

## 🎯 Quick Start

### Test on Web (Fastest - Recommended First)
```bash
npm start
# Press 'w' for web
```

**What to test**:
- Camera permission granted
- Live camera feed visible
- Hair color applies in real-time
- MediaPipe loads (check console for "[HairSeg] MediaPipe face landmarks loaded successfully")
- Try all 17 color presets
- Test ombre mode
- Adjust strength slider
- Use before/after toggle

---

## 📱 Test on iOS Device

### Prerequisites:
- Mac with Xcode installed
- iOS device connected via USB
- Developer account (free tier works)

### Build & Run:
```bash
# Clean build (recommended after changes)
npx expo prebuild --clean

# Run on device
npm run ios -- --device

# Or select specific device
npm run ios -- --device --simulator="iPhone 15 Pro"
```

### What to Test:

#### 1. **Camera Loading (Critical)**
- ✅ App launches without crash
- ✅ Camera permission prompt appears
- ✅ After granting, camera starts
- ✅ GL overlay renders
- ✅ No crash when camera loads

#### 2. **Hair Coloring**
- Try Rose Gold (default color)
- Swipe through color presets
- Adjust HSL sliders
- Verify color applies to hair region

#### 3. **Ombre Mode**
- Toggle ombre switch
- Select Dark Chocolate (root)
- Select Golden Blonde (tips)
- Verify gradient effect

#### 4. **Performance**
- Check FPS counter (expect ~10 FPS)
- Verify smooth UI interactions
- No lag when adjusting sliders

#### 5. **Error Recovery**
- Cover camera briefly
- Move to low light
- Verify app doesn't crash

---

## 🤖 Test on Android Device

### Prerequisites:
- Android Studio installed
- Android device with USB debugging enabled
- ADB configured

### Build & Run:
```bash
# Clean build
npx expo prebuild --clean

# Run on device
npm run android

# Or build and install manually
npx expo run:android --device
```

### What to Test:
Same as iOS testing checklist above.

**Additional Android-specific tests**:
- Test camera rotation (portrait/landscape)
- Test with back button navigation
- Test app backgrounding/foregrounding

---

## 🧪 Detailed Feature Testing

### Color Preset Testing

Test each category:

**Natural Tones** (should look realistic):
1. Platinum Blonde - Very light, almost white
2. Golden Blonde - Warm yellow tone
3. Honey Blonde - Darker golden
4. Auburn - Reddish brown
5. Chestnut - Medium brown
6. Dark Chocolate - Deep brown

**Fashion Colors** (vibrant but wearable):
7. Burgundy - Deep wine red
8. Rose Gold - Pink-gold shimmer ⭐
9. Copper Red - Bright orange-red
10. Cherry Red - Bold red

**Fantasy Colors** (fun and colorful):
11. Lavender - Light purple
12. Violet - Deep purple
13. Pink Blush - Soft pink
14. Mint Green - Pastel green
15. Teal - Blue-green
16. Ocean Blue - Medium blue
17. Silver Gray - Cool gray

### Ombre Testing

**Test these combinations**:

1. **Natural Ombre**:
   - Root: Dark Chocolate
   - Tip: Golden Blonde
   - Should show smooth gradient

2. **Vibrant Ombre**:
   - Root: Burgundy
   - Tip: Rose Gold
   - Should show color transition

3. **Fantasy Ombre**:
   - Root: Violet
   - Tip: Pink Blush
   - Should show purple to pink fade

### Slider Testing

**HSL Sliders**:
- Hue (0-360): Drag across full spectrum
- Saturation (0-100): From gray to vivid
- Lightness (0-100): From black to white

**Strength Slider**:
- 0%: Original video (no color)
- 50%: Subtle tint
- 100%: Full color application

**Ombre Sliders**:
- Test root color HSL
- Test tip color HSL
- Verify both affect gradient

### UI Testing

**Top Bar**:
- Camera toggle (on/off)
- Before/After toggle
- Debug info toggle

**Bottom Tabs**:
- Switch Color ↔ Style
- Verify tab content changes
- Verify selected tab highlights

**Color Tab**:
- Scroll preset grid
- Tap presets (should apply instantly)
- Open HSL accordion
- Adjust sliders
- Toggle ombre
- Adjust ombre colors

**Style Tab** (ready for overlays):
- Verify placeholder UI
- Check style preset grid
- Test adjustment sliders

---

## 🐛 Troubleshooting

### Camera doesn't start
**Check**:
- Camera permission granted?
- Console logs for errors
- Try restarting app

**Fix**:
```bash
# iOS: Reset permissions
xcrun simctl privacy booted reset camera com.hairnow.app

# Android: Clear app data
adb shell pm clear com.hairnow.app
```

### App crashes on camera load
**Check**:
- Console for error messages
- Max consecutive errors reached?

**Fix**:
- Should be fixed with new error handling
- If still crashing, check logs:
```bash
# iOS
xcrun simctl spawn booted log stream --predicate 'processImagePath contains "HairNow"'

# Android
adb logcat | grep HairNow
```

### MediaPipe not loading
**Expected on mobile** - will fall back to gradient mask.

**On web**:
- Check browser console
- Verify internet connection
- CDN may be blocked (try different network)

### Colors not applying
**Check**:
- Mode is set to "Color" (not "Style")
- Strength slider not at 0%
- Before/After not showing "before"
- Camera feed is visible

### Ombre not working
**Check**:
- Ombre toggle is ON
- Both root and tip colors selected
- Strength slider above 0%

### Performance issues
**If FPS < 5**:
- Check device specs (may be old device)
- Try lowering capture quality in code:
  ```typescript
  quality: 0.2, // lower = faster
  ```

---

## 📊 Expected Performance

### Web:
- Frame capture: 30 FPS
- Hair segmentation: 20-30 FPS
- GL rendering: 60 FPS
- Overall: 20-30 FPS smooth

### iOS:
- Frame capture: ~10 FPS
- Hair segmentation: 10-15 FPS
- GL rendering: 60 FPS
- Overall: 10 FPS acceptable

### Android:
- Frame capture: ~10 FPS
- Hair segmentation: 10-15 FPS
- GL rendering: 60 FPS
- Overall: 10 FPS acceptable

---

## ✅ Success Criteria

### Must Work:
- ✅ App launches
- ✅ Camera starts without crash
- ✅ Colors apply to hair region
- ✅ UI is responsive
- ✅ No crashes during normal use

### Should Work:
- ✅ MediaPipe on web
- ✅ All 17 colors look good
- ✅ Ombre effect smooth
- ✅ Sliders respond instantly
- ✅ Before/After works

### Nice to Have:
- ⭐ MediaPipe on mobile (may not work on all devices)
- ⭐ Perfect hair detection (gradient is acceptable)
- ⭐ High FPS (10 is acceptable)

---

## 📝 Report Issues

If you find bugs, note:
1. Device model and OS version
2. Steps to reproduce
3. Console error messages
4. Screenshots/screen recording
5. Expected vs actual behavior

---

## 🎉 If Everything Works

You should see:
- ✅ Smooth camera feed
- ✅ Hair coloring in real-time
- ✅ Rose Gold default color applied
- ✅ 17 color presets working
- ✅ Ombre mode creating gradients
- ✅ ~10-30 FPS performance
- ✅ No crashes or freezes

**Congrats! Your AR hair coloring app is working!** 🎨💇‍♀️

---

*Ready to build for TestFlight? See TESTFLIGHT_GUIDE.md*
