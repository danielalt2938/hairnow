# 🚀 Quick Start - HairNow

## What's New

✅ **MediaPipe enabled** - Better hair detection using face landmarks
✅ **17 color presets** - Natural, fashion, and fantasy colors
✅ **Mobile crash fixed** - Robust error handling throughout
✅ **Example hair masks** - System ready for overlay assets

## Test It Now

### Option 1: Web (Fastest)
```bash
npm start
# Press 'w'
```

### Option 2: iOS Device
```bash
npx expo prebuild --clean
npm run ios -- --device
```

### Option 3: Android Device
```bash
npx expo prebuild --clean
npm run android
```

## What to Try

1. **Launch app** - Camera should start without crash ✅
2. **Pick a color** - Try Rose Gold (default) or any of 17 presets
3. **Adjust sliders** - HSL controls for custom colors
4. **Enable ombre** - Dark Chocolate → Golden Blonde looks great
5. **Toggle before/after** - See the transformation

## 17 Color Presets

### Natural (6)
Platinum Blonde • Golden Blonde • Honey Blonde
Auburn • Chestnut • Dark Chocolate

### Fashion (4)
Burgundy • **Rose Gold** ⭐ • Copper Red • Cherry Red

### Fantasy (7)
Lavender • Violet • Pink Blush • Mint Green
Teal • Ocean Blue • Silver Gray

## Expected Performance

- **Web**: 20-30 FPS with MediaPipe
- **Mobile**: ~10 FPS (acceptable)
- **GL Rendering**: 60 FPS (all platforms)

## If Something Goes Wrong

### App crashes on camera load?
**Should be fixed!** Check console logs if it still happens.

### Colors not applying?
- Check mode is "Color" (not "Style")
- Strength slider not at 0%
- Before/After toggle not on "before"

### MediaPipe not loading?
**Expected on mobile** - will use simpler detection automatically.

## Documentation

- `IMPLEMENTATION_COMPLETE.md` - Full summary
- `MEDIAPIPE_IMPLEMENTATION.md` - Technical details
- `TESTING_INSTRUCTIONS.md` - Complete test guide
- `src/assets/styles/HAIR_MASKS_INFO.md` - Overlay system

## Ready to Deploy?

See `TESTFLIGHT_GUIDE.md` for iOS TestFlight deployment.

---

**That's it! Start the app and try coloring your hair!** 💇‍♀️✨
