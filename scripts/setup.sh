#!/bin/bash

# HairNow Setup Script
# Run this after cloning the repo to set up the project

set -e

echo "🎨 HairNow Setup Script"
echo "======================="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js $(node --version) found"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

# Create placeholder assets if they don't exist
echo ""
echo "🖼️  Creating placeholder assets..."

mkdir -p assets

# Create simple placeholder icons using ImageMagick (if available)
if command -v convert &> /dev/null; then
    echo "  Creating icon.png..."
    convert -size 1024x1024 xc:#8B5CF6 -gravity center -pointsize 200 -fill white -annotate +0+0 "H" assets/icon.png 2>/dev/null || echo "  Skipped (ImageMagick error)"

    echo "  Creating adaptive-icon.png..."
    cp assets/icon.png assets/adaptive-icon.png 2>/dev/null || true

    echo "  Creating splash.png..."
    convert -size 2048x2048 xc:#111827 -gravity center -pointsize 300 -fill #8B5CF6 -annotate +0+0 "HairNow" assets/splash.png 2>/dev/null || echo "  Skipped (ImageMagick error)"

    echo "  Creating favicon.png..."
    convert -size 48x48 xc:#8B5CF6 assets/favicon.png 2>/dev/null || echo "  Skipped (ImageMagick error)"
else
    echo "  ⚠️  ImageMagick not found. Please create assets manually:"
    echo "     - assets/icon.png (1024x1024)"
    echo "     - assets/adaptive-icon.png (1024x1024)"
    echo "     - assets/splash.png (2048x2048)"
    echo "     - assets/favicon.png (48x48)"
fi

# Create model directories
echo ""
echo "📁 Creating model directories..."
mkdir -p assets/models/hair_segmentation
mkdir -p assets/models/face_landmarks

# Prebuild
echo ""
echo "🔨 Running expo prebuild..."
npx expo prebuild

echo ""
echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo "   1. Add ML models to assets/models/ (see MODELS.md)"
echo "   2. Add style PNG overlays to src/assets/styles/ (see ADDING_STYLES.md)"
echo "   3. Replace placeholder icons in assets/ with custom designs"
echo "   4. Run: npm run ios  (or npm run android)"
echo ""
echo "📚 Documentation:"
echo "   - README.md - Full documentation"
echo "   - QUICKSTART.md - Quick start guide"
echo "   - ADDING_STYLES.md - How to add hair styles"
echo "   - MODELS.md - ML model setup"
echo ""
