# Agent Handoff Document

## Current State (Updated: after T301 Camera Module completion)

### Project: Studybara
A Snapchat clone with education-first features for college students. "Study notes are forever, party pics disappear."

### Branch Status
- **Current Branch**: main
- **All work merged**: Camera module (T301) successfully integrated
- **GitHub**: Only main branch exists (feature branches cleaned up)

### Completed Tasks
1. **T101-T104**: Development environment, backend, MCP integration, project structure ✅
2. **T201**: Authentication system with Supabase ✅
3. **T202**: Theme system (Study/Social modes) ✅
4. **T301**: Camera Module ✅
   - Camera & media library permissions (unified)
   - Photo capture with iOS-style button
   - Photo preview (simplified - no captions yet)
   - Save photos to device gallery
   - Comprehensive test coverage

### Key Implementation Details

#### Camera Implementation
- Uses `expo-camera` SDK 53 non-deprecated APIs
- Unified permission flow (camera + media library together)
- iOS-style capture button (colored ring with transparent gap)
- Theme-aware UI (blue for study, yellow for social)
- Known issue: Expo Go requires force quit/restart after permission changes

#### Project Structure
```
src/
├── components/
│   ├── auth/          # Login/Signup screens
│   └── camera/        # CameraView, PhotoPreview
├── contexts/          # AuthContext, ThemeContext  
├── hooks/             # useAuth, useCamera, useTheme
├── screens/           # Screen components
├── services/          # Supabase client
└── types/            # TypeScript definitions
```

### Next Task: T302 Mode Toggle System
- Create mode toggle UI component
- Add visual mode indicators
- Connect mode to theme system
- Test mode switching

### Important Notes
1. **Demo account**: demo@studysnap.app / demo123456
2. **Metro**: Running on port 8081
3. **Aliases**: Use without asking (p=proceed, h=handoff, g=commit, gm=commit+merge+push)
4. **GitHub**: Keep only main branch, no feature branches on remote

### Environment
- React Native 0.79.4 + Expo SDK 53
- TypeScript 5.8.3
- Supabase for backend
- gluestack-ui for components
- iOS development focus
