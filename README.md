# React Native iOS App

A modern React Native application built with TypeScript and optimized for iOS development.

## Prerequisites

- Node.js 18+ installed
- iOS Simulator (comes with Xcode)
- Xcode 15+ installed from App Store

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm start
   ```

3. **Run on iOS Simulator:**
   - Press `i` in the terminal after starting the dev server
   - Or run: `npm run ios`

Note: This is an Expo managed project. iOS native dependencies will be handled automatically when you run the app.

## Project Structure

```
.
├── App.tsx              # Main application component
├── app.json            # Expo configuration
├── tech-stack.md       # Detailed tech stack documentation
├── memory-bank/        # Project documentation
└── assets/            # Images and other assets
```

## Available Scripts

- `npm start` - Start the Expo development server
- `npm run ios` - Run the app on iOS simulator
- `npm run android` - Run the app on Android emulator
- `npm run web` - Run the app in web browser

## Tech Stack

See [tech-stack.md](./tech-stack.md) for detailed information about the technologies used.

## Development

The app is set up with:
- TypeScript for type safety
- React Native 0.79.4 with new architecture
- Expo SDK 53 for enhanced developer experience
- iOS-optimized components and styling

## Next Steps

1. Run the app on iOS simulator
2. Explore the Hello World implementation in App.tsx
3. Start building your features! 