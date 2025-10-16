# TestFlight Deployment Guide

## ✅ TestFlight Scripts Added

You can now deploy to TestFlight using these commands:

```bash
# Build for TestFlight (uploads to EAS servers)
npm run testflight

# Submit to TestFlight (sends to App Store Connect)
npm run testflight:submit

# Build AND submit in one command
npm run testflight:all
```

## 🚀 Quick Start: Deploy to TestFlight

### Step 1: Prerequisites

**You need:**
1. ✅ Apple Developer Account ($99/year)
2. ✅ App Store Connect access
3. ✅ Expo account (free)
4. ✅ EAS CLI installed (already done ✅)

### Step 2: Login to EAS

```bash
eas login
```

### Step 3: Configure Your App

1. **Get your App Store Connect ID:**
   - Go to https://appstoreconnect.apple.com
   - Click on your app (or create one)
   - Copy the App ID from the URL or App Information

2. **Update eas.json:**
   ```bash
   # Edit eas.json and replace YOUR_APP_STORE_CONNECT_ID with your actual ID
   ```

### Step 4: Build for TestFlight

```bash
npm run testflight
```

This will:
- Build your app on EAS servers
- Create an .ipa file
- Auto-increment version number
- Take ~10-15 minutes

### Step 5: Submit to TestFlight

```bash
npm run testflight:submit
```

This will:
- Submit the .ipa to App Store Connect
- Upload to TestFlight
- Make it available for internal testing

### Step 6: Add Testers

1. Go to App Store Connect
2. Navigate to TestFlight tab
3. Add internal testers (email addresses)
4. They'll receive invite emails

## 📋 Detailed Steps

### First Time Setup

#### 1. Create App in App Store Connect

```bash
# Go to https://appstoreconnect.apple.com
# Click "My Apps" → "+" → "New App"

# Fill in:
- Platform: iOS
- Name: HairNow
- Primary Language: English
- Bundle ID: com.yourcompany.hairnow (must match app.json)
- SKU: hairnow-ios (unique identifier)
```

#### 2. Update app.json with Bundle ID

Your current bundle ID in app.json:
```json
{
  "expo": {
    "ios": {
      "bundleIdentifier": "com.yourcompany.hairnow"
    }
  }
}
```

Make sure this matches your App Store Connect Bundle ID.

#### 3. Update eas.json with App ID

```json
{
  "submit": {
    "testflight": {
      "ios": {
        "ascAppId": "1234567890"  // Your App ID from App Store Connect
      }
    }
  }
}
```

### Build Process

#### Option A: Build Only (Manual Submit Later)

```bash
npm run testflight
```

Then later, submit manually:
```bash
npm run testflight:submit
```

#### Option B: Build + Auto Submit

```bash
npm run testflight:all
```

This does both steps automatically.

### What Happens During Build?

1. **EAS validates your config**
   - Checks bundle ID
   - Verifies certificates
   - Validates provisioning profiles

2. **EAS builds your app**
   - Installs dependencies
   - Runs expo prebuild
   - Compiles native code
   - Creates .ipa file

3. **Auto-increment version**
   - Bumps build number automatically
   - Follows semantic versioning

4. **Upload to servers**
   - Stores .ipa on EAS servers
   - Ready for submission

## 🔐 Certificates & Provisioning

EAS handles this automatically! No need to:
- Create certificates manually
- Download provisioning profiles
- Configure Xcode

EAS will:
- Generate certificates for you
- Store them securely
- Reuse them for future builds

## 🧪 Testing Your Build

### Internal Testing (Immediate)

1. Build completes
2. Submit to TestFlight
3. Add testers in App Store Connect
4. Testers get email invite
5. Install TestFlight app
6. Install your app
7. **Testing within 5 minutes!**

### External Testing (Requires Review)

1. Submit to external testing
2. Apple reviews (1-2 days)
3. Add external testers
4. Share public link or invite by email

## 📊 Build Status

Check build status:
```bash
eas build:list
```

View specific build:
```bash
eas build:view [BUILD_ID]
```

## ⚠️ Common Issues

### Issue: "No bundle identifier found"

**Fix:**
```bash
# Make sure app.json has:
{
  "expo": {
    "ios": {
      "bundleIdentifier": "com.yourcompany.hairnow"
    }
  }
}
```

### Issue: "App Store Connect API key not found"

**Fix:**
```bash
# Run this to authenticate:
eas submit --platform ios

# EAS will guide you through:
# 1. Login to Apple
# 2. Generate API key
# 3. Store it securely
```

### Issue: "Build failed - dependency errors"

**Fix:**
```bash
# Clean install:
rm -rf node_modules package-lock.json
npm install

# Try again:
npm run testflight
```

### Issue: "Invalid provisioning profile"

**Fix:**
```bash
# Clear credentials and regenerate:
eas credentials --platform ios

# Select "Remove all credentials"
# Then rebuild - EAS will create new ones
```

## 🎯 Quick Commands Reference

```bash
# Login to EAS
eas login

# Build for TestFlight
npm run testflight

# Submit to TestFlight
npm run testflight:submit

# Build + Submit in one go
npm run testflight:all

# Check build status
eas build:list

# View specific build
eas build:view [BUILD_ID]

# Manage credentials
eas credentials --platform ios

# Cancel running build
eas build:cancel [BUILD_ID]
```

## 🔄 Update Workflow

When you make changes and want to push an update:

```bash
# 1. Make your code changes
# 2. Test locally
npm run ios

# 3. Build for TestFlight
npm run testflight

# 4. Submit to TestFlight
npm run testflight:submit

# 5. Testers auto-notified of update
```

## 📝 Version Management

### Automatic (Recommended)

EAS auto-increments build number:
- Version: 1.0.0 (stays same)
- Build: 1, 2, 3, 4... (auto-increments)

### Manual

Update in app.json:
```json
{
  "expo": {
    "version": "1.0.0",
    "ios": {
      "buildNumber": "1"
    }
  }
}
```

## 🎉 First Deploy Checklist

- [ ] Apple Developer Account active
- [ ] Created app in App Store Connect
- [ ] Bundle ID matches in app.json and App Store Connect
- [ ] Got App Store Connect App ID
- [ ] Updated eas.json with App ID
- [ ] Logged into EAS (`eas login`)
- [ ] Run `npm run testflight`
- [ ] Wait ~10-15 minutes for build
- [ ] Run `npm run testflight:submit`
- [ ] Add testers in App Store Connect
- [ ] Test the app!

## 🚀 You're Ready!

Try it now:
```bash
npm run testflight
```

The build will run on EAS servers, and you'll get a notification when it's done.

Need help? Check:
- EAS Docs: https://docs.expo.dev/submit/introduction/
- TestFlight Guide: https://developer.apple.com/testflight/
- Build Troubleshooting: https://docs.expo.dev/build-reference/troubleshooting/
