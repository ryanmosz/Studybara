# React Native iOS Project Tech Stack

## Core Technologies

### React Native
- **Version**: 0.79.4 (Latest stable)
- **Architecture**: New Architecture enabled (Fabric + TurboModules)
- **Purpose**: Cross-platform mobile development with native performance

### Development Environment

#### Expo (Development Build)
- **Version**: SDK 53.0.12
- **Purpose**: Modern development tools, OTA updates, and managed workflow
- **Why**: Provides excellent DX while maintaining full native code access

#### Metro
- **Version**: Latest (bundled with React Native)
- **Purpose**: JavaScript bundler optimized for React Native

### Language & Type Safety

#### TypeScript
- **Version**: 5.8.3
- **Purpose**: Type safety, better IDE support, and improved developer experience
- **Config**: Strict mode enabled

### State Management

#### Zustand
- **Version**: ^5.0.5
- **Purpose**: Lightweight, TypeScript-first state management
- **Why**: Simple API, minimal boilerplate, excellent performance

### Navigation

#### React Navigation
- **Version**: @react-navigation/native@^7.1.14, @react-navigation/native-stack@^7.3.21
- **Purpose**: Native navigation with gesture support
- **Stack**: Native Stack Navigator for iOS-native transitions
- **Dependencies**: react-native-screens@^4.11.1

### Backend & Database

#### Supabase
- **Version**: @supabase/supabase-js@^2.50.0
- **Purpose**: Backend as a Service - Authentication, Database, Realtime, Storage
- **Why**: Complete backend solution with excellent React Native support

### Styling & UI Components

#### Gluestack UI
- **Version**: @gluestack-ui/themed@^1.1.73, @gluestack-style/react@^1.0.57
- **Purpose**: Modern component library with theme support
- **Why**: Excellent theming capabilities for Study/Social modes

#### NativeWind (TailwindCSS for React Native)
- **Version**: 4.x
- **Purpose**: Utility-first styling with excellent DX
- **Why**: Rapid prototyping, works alongside Gluestack for custom styling

### API & Data Fetching

#### TanStack Query (React Query)
- **Version**: @tanstack/react-query@^5.81.2
- **Purpose**: Server state management, caching, and synchronization
- **Why**: Excellent caching, background refetching, optimistic updates

#### Axios
- **Version**: 1.6+
- **Purpose**: HTTP client with interceptors and better error handling
- **Why**: Useful for non-Supabase APIs (OCR services, external integrations)

### Forms & Validation

#### React Hook Form
- **Version**: react-hook-form@^7.58.1
- **Purpose**: Performant forms with minimal re-renders
- **Validation**: zod@^3.25.67 for schema validation

### Media & Camera

#### Expo Camera & Media Libraries
- **Version**: expo-camera@^16.1.8, expo-media-library@^17.1.7, expo-image-picker@^16.1.4
- **Purpose**: Camera functionality and media management
- **Why**: Core feature for Study/Social mode photo capture

### Testing

#### Jest
- **Version**: 29.x
- **Purpose**: Unit and integration testing
- **Config**: React Native preset

#### React Native Testing Library
- **Version**: 12.x
- **Purpose**: Component testing with user-centric approach

#### Detox
- **Version**: 20.x
- **Purpose**: E2E testing for iOS
- **Why**: Native testing with excellent iOS support

### Code Quality

#### ESLint
- **Version**: 8.x
- **Config**: Extends react-native-community
- **Purpose**: Code linting and consistency

#### Prettier
- **Version**: 3.x
- **Purpose**: Code formatting
- **Integration**: ESLint integration for consistent formatting

### Development Tools

#### Flipper
- **Version**: Latest
- **Purpose**: Debugging platform
- **Plugins**: React DevTools, Network Inspector, Layout Inspector

#### Reactotron
- **Version**: 3.x
- **Purpose**: Desktop app for inspecting React Native apps
- **Features**: Redux/Zustand monitoring, API tracking, performance monitoring

### iOS Specific

#### CocoaPods
- **Version**: 1.14+
- **Purpose**: iOS dependency management
- **Config**: Use frameworks, modular headers enabled

### Build & Deployment

#### EAS (Expo Application Services)
- **Purpose**: Cloud build service, OTA updates
- **Why**: Simplified CI/CD, no Mac required for iOS builds

#### Fastlane (Alternative)
- **Purpose**: Automated deployment to App Store
- **Why**: More control over build process

### Performance Monitoring

#### Sentry
- **Version**: Latest React Native SDK
- **Purpose**: Error tracking and performance monitoring
- **Features**: Crash reporting, performance tracing, release health

### Additional Libraries

#### React Native Reanimated
- **Version**: react-native-reanimated@^3.18.0
- **Purpose**: Smooth animations at 60fps
- **Why**: Declarative API, runs on UI thread

#### React Native Gesture Handler
- **Version**: react-native-gesture-handler@^2.26.0
- **Purpose**: Native gesture management
- **Why**: Better performance than JS-based gestures

#### React Native Safe Area Context
- **Version**: react-native-safe-area-context@^5.5.0
- **Purpose**: Handle safe areas (notch, home indicator)

#### React Native SVG
- **Version**: react-native-svg@^15.12.0
- **Purpose**: SVG support for icons and graphics

#### AsyncStorage
- **Version**: @react-native-async-storage/async-storage@^2.2.0
- **Purpose**: Persistent storage
- **Alternative**: MMKV for better performance

#### React Native UUID
- **Version**: react-native-uuid@^2.0.3
- **Purpose**: Generate unique identifiers
- **Why**: Essential for message and group IDs

## Development Workflow

1. **Expo Development Build** for rapid development
2. **TypeScript** for type safety
3. **Gluestack UI** for themed UI components + **NativeWind** for utility styling
4. **Zustand** for state management
5. **TanStack Query** for server state
6. **Supabase** for backend services
7. **Jest + Detox** for comprehensive testing

## Why This Stack?

- **Modern**: Uses latest stable versions and new React Native architecture
- **Developer Experience**: TypeScript, hot reload, excellent debugging tools
- **Performance**: New architecture, Reanimated 3, native gestures
- **Maintainable**: Strong typing, good testing tools, consistent patterns
- **iOS Optimized**: Native navigation, gestures, and animations
- **Production Ready**: Error monitoring, E2E testing, CI/CD integration 