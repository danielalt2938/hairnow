#!/bin/bash
# Create placeholder icons using ImageMagick or just blank PNGs

# Create 1024x1024 icon (App Store)
convert -size 1024x1024 xc:#8B5CF6 -fill white -pointsize 200 -gravity center -annotate +0+0 "H" icon.png 2>/dev/null || \
  python3 -c "from PIL import Image, ImageDraw, ImageFont; img = Image.new('RGB', (1024, 1024), '#8B5CF6'); d = ImageDraw.Draw(img); d.text((512, 512), 'H', fill='white', anchor='mm', font=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', 400)); img.save('icon.png')" 2>/dev/null || \
  echo "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==" | base64 -d > icon_temp.png && convert icon_temp.png -resize 1024x1024 icon.png 2>/dev/null

# Create adaptive icon (512x512)
cp icon.png adaptive-icon.png 2>/dev/null || convert icon.png -resize 512x512 adaptive-icon.png 2>/dev/null

# Create splash screen (1284x2778 for iPhone 14 Pro Max)
convert -size 1284x2778 xc:#8B5CF6 -fill white -pointsize 150 -gravity center -annotate +0+0 "HairNow" splash.png 2>/dev/null || \
  python3 -c "from PIL import Image, ImageDraw, ImageFont; img = Image.new('RGB', (1284, 2778), '#8B5CF6'); d = ImageDraw.Draw(img); d.text((642, 1389), 'HairNow', fill='white', anchor='mm', font=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', 150)); img.save('splash.png')" 2>/dev/null

# Create favicon (48x48)
convert icon.png -resize 48x48 favicon.png 2>/dev/null || cp icon.png favicon.png 2>/dev/null

echo "Icons created!"
