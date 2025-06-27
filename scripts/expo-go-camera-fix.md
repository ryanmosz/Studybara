# Expo Go Camera Permission Fix Guide

## The Issue
Expo Go handles camera permissions differently than standalone apps. The permission state can get cached and not update properly when you change settings.

## Known Workarounds

### Option 1: Force Quit and Restart
1. Enable camera permission in Settings → Expo Go → Camera
2. **Force quit Expo Go** (swipe up and remove from app switcher)
3. Open Expo Go again
4. Navigate back to your project
5. Camera should now work

### Option 2: Clear Expo Go Cache
1. In Expo Go, shake device or press Cmd+D (simulator)
2. Select "Clear bundler cache"
3. Let the app reload
4. Try camera test again

### Option 3: Use Development Build
The most reliable solution is to create a development build:
```bash
npx eas build --profile development --platform ios
```
This creates a custom Expo Go-like app specifically for your project with proper permission handling.

## Why This Happens
- Expo Go is a container app that hosts multiple projects
- Permission state is sometimes cached at the Expo Go level
- The JavaScript permission hooks may not detect OS-level permission changes
- This is a known limitation of testing in Expo Go vs standalone apps

## Testing Recommendations
1. For development: Accept the force-quit workaround
2. For proper testing: Use a development build
3. For production: The issue won't exist in standalone apps

## Temporary Code Workaround
If you need to bypass the permission screen during development:
```javascript
// In CameraView.tsx, temporarily comment out the permission check:
// if (!isGranted) { ... }
// This will show the camera directly (only for testing!)
```

**Note**: Never ship this workaround to production! 