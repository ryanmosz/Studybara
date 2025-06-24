# Quick Start - Ready to Build! 🚀

## ✅ All Decisions Made
1. **User Stories**: Dual-mode camera system (photo/video/text)
2. **Data Model**: Unified messages table with mode field
3. **UI/UX**: Snapchat-style with dual color themes
4. **Tech Stack**: React Native + Supabase + Gluestack UI

## 🎨 Your Color Palettes

### Study Mode 📚
- White: `#FFFFFF`
- Very Dark Blue: `#00171F`
- Dark Blue: `#003459`
- Medium Blue: `#007EA7`
- Bright Blue: `#00A8E8`

### Social Mode 🎉
- Very Dark: `#0C0F0A`
- Hot Pink: `#FF206E`
- Bright Yellow: `#FBFF12`
- Cyan: `#41EAD4`
- White: `#FFFFFF`

## 📋 Next Steps (In Order)

### 1. Environment Setup (10 mins)
```bash
# Create new project in clean directory
cd ~/Desktop  # or wherever you want
npx create-expo-app studysnap --template
cd studysnap

# Install dependencies
npm install @supabase/supabase-js
npm install native-base
npm install expo-camera expo-media-library
npm install react-native-safe-area-context react-native-svg
```

### 2. Configure Cursor (5 mins)
1. Open Cursor Settings
2. Go to Features → Docs
3. Add documentation:
   - Expo SDK 53
   - React Native 0.79.4
   - Supabase JS v2
   - Gluestack UI

### 3. Set up Supabase (10 mins)
1. Create project at supabase.com
2. Copy the SQL from `supabase-quick-setup.sql`
3. Run in SQL editor
4. Get your API keys
5. Create `.env.local`:
```
EXPO_PUBLIC_SUPABASE_URL=your-project-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Initial File Structure
```
studysnap/
├── app/
│   ├── (auth)/
│   │   ├── login.tsx
│   │   └── signup.tsx
│   ├── (tabs)/
│   │   ├── camera.tsx
│   │   ├── groups.tsx
│   │   ├── friends.tsx
│   │   └── vault.tsx
│   └── _layout.tsx
├── components/
│   ├── Camera/
│   │   ├── CameraView.tsx
│   │   └── ModeToggle.tsx
│   └── UI/
│       └── ThemedView.tsx
├── lib/
│   └── supabase.ts
├── hooks/
│   └── useTheme.ts
└── constants/
    └── themes.ts
```

### 5. First Code Files

**lib/supabase.ts**:
```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

**constants/themes.ts**:
Copy from `color-themes.js` we created

### 6. MVP Implementation Order
1. **Auth** (3-4 hours)
   - Login/Signup screens
   - Supabase auth integration
   
2. **Camera** (4-5 hours)
   - Basic camera view
   - Mode toggle
   - Capture photo/video
   
3. **Navigation** (2 hours)
   - Tab navigation
   - Swipe gestures
   
4. **Groups** (4-5 hours)
   - Create/join groups
   - List groups
   - Invite system
   
5. **Messages** (4-5 hours)
   - Send to group (study)
   - Send to friend (social)
   - View messages
   
6. **OCR** (3-4 hours)
   - Integrate OCR service
   - Process study images
   
7. **Polish** (remaining time)
   - Filters
   - Animations
   - Error handling

## 🚨 Remember
- Start with auth - everything depends on it
- Use the unified messages table for both modes
- Keep the UI simple - Snapchat-style
- Mode toggle should be prominent
- Test on real device early

## 🎯 Tuesday 8 PM Goal
Working app with:
- [ ] User can sign up/login
- [ ] Camera works with mode toggle
- [ ] Can capture photo/video/text
- [ ] Can create/join groups
- [ ] Study content saved to vault
- [ ] Social content disappears
- [ ] Basic OCR working
- [ ] Deployed somewhere

---

*Ready? Start with step 1 - create the new project!* 