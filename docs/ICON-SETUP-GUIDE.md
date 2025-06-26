# Studybara App Icon Setup Guide

## Overview
This guide will help you set up your Studybara capybara icon for your React Native Expo app.

## Icon Requirements

### Required Sizes
Expo requires the following icon files:
- **icon.png**: 1024x1024px (main app icon)
- **adaptive-icon.png**: 1024x1024px (Android adaptive icon)
- **favicon.png**: 48x48px (web favicon)
- **splash-icon.png**: 200x200px (splash screen icon)

### iOS Specific
iOS will automatically generate all required sizes from your 1024x1024 icon.

### Android Specific
Android uses adaptive icons which consist of:
- Foreground layer (your capybara)
- Background layer (can be a solid color or gradient)

## Step-by-Step Setup

### 1. Prepare Your Icon Files

First, save your capybara icon as `icon.png` at 1024x1024px resolution in the `assets/` folder.

```bash
# Your icon should be placed here:
assets/icon.png
```

### 2. Generate Other Required Sizes

You can use an image editor or online tools to resize your icon:

```bash
# Required files in assets/ folder:
assets/icon.png              # 1024x1024px - Main app icon
assets/adaptive-icon.png     # 1024x1024px - Android adaptive icon
assets/favicon.png          # 48x48px - Web favicon  
assets/splash-icon.png      # 200x200px - Splash screen icon
```

### 3. Update app.json Configuration

The icon configuration is already set up in your `app.json`:

```json
{
  "expo": {
    "name": "Studybara",
    "slug": "studybara",
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash-icon.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "ios": {
      "supportsTablet": true
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#003459"
      }
    },
    "web": {
      "favicon": "./assets/favicon.png"
    }
  }
}
```

### 4. Android Adaptive Icon Setup

For the best Android experience, you might want to:
1. Keep the capybara on a transparent background for `adaptive-icon.png`
2. Set a nice background color in `app.json` (currently set to Studybara blue #003459)

### 5. Splash Screen Customization

Update the splash screen to match Studybara branding:

```json
"splash": {
  "image": "./assets/splash-icon.png",
  "resizeMode": "contain",
  "backgroundColor": "#003459"  // Studybara blue background
}
```

### 6. Apply the Changes

After placing all icon files:

```bash
# Clear the cache and restart
npx expo start -c
```

### 7. Test Your Icons

- **iOS Simulator**: Icons will appear on the home screen
- **Android**: Test both the launcher icon and adaptive icon behavior
- **Web**: Check the favicon in the browser tab

## Icon Design Tips

1. **Padding**: Leave about 10-15% padding around your capybara for better appearance
2. **Simplicity**: The icon will be shown at small sizes, so keep it simple
3. **Colors**: Ensure good contrast with both light and dark backgrounds
4. **Testing**: Test on both iOS and Android to ensure it looks good everywhere

## Troubleshooting

### Icon Not Updating?
```bash
# Clear all caches
npx expo start -c
rm -rf .expo
rm -rf node_modules/.cache
```

### Android Icon Issues?
- Ensure your adaptive-icon.png has a transparent background
- The capybara should be centered with adequate padding
- Check that the backgroundColor in app.json provides good contrast

### iOS Icon Issues?
- iOS is more forgiving but ensure your icon.png is exactly 1024x1024px
- No transparency needed for the main icon.png

## Quick Checklist

- [ ] Place capybara icon as `assets/icon.png` (1024x1024px)
- [ ] Copy same file to `assets/adaptive-icon.png` 
- [ ] Create smaller version as `assets/splash-icon.png` (200x200px)
- [ ] Create tiny version as `assets/favicon.png` (48x48px)
- [ ] Run `npx expo start -c` to see changes
- [ ] Test on iOS simulator
- [ ] Test on Android emulator (if available)

## Need Help?

If you're having trouble with image resizing, here are some free tools:
- Online: [Canva](https://www.canva.com), [GIMP Online](https://www.photopea.com/)
- Mac: Preview app can resize images
- Command line: ImageMagick (`brew install imagemagick`)

Example ImageMagick commands:
```bash
# Create splash icon
convert icon.png -resize 200x200 splash-icon.png

# Create favicon
convert icon.png -resize 48x48 favicon.png
```

Good luck with your Studybara launch! 🎓🦫 