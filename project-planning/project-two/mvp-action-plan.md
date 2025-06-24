# MVP Action Plan - SnapConnect

> **NEW STRATEGY**: After MVP, focus on ONE perfect user story first, not all 6 (see success-metrics.md)

## React Native + Supabase (DECIDED ✅)

### 🚨 FIRST: Configure Cursor (10 mins - CRITICAL!)
1. **Add Versioned Docs** (see `cursor-docs-setup.md`):
   - Open Cursor Settings (Cmd + ,)
   - Go to Features → Docs
   - Add: Expo SDK 53, React Native 0.79.4, Supabase JS v2
   
2. **Setup MCP for Supabase** (see `mcp-supabase-setup.md`):
   - Get personal access token from Supabase
   - Create `mcp.json` with your project reference
   - Add `mcp.json` to `.gitignore`
   - Restart Cursor

3. Create `.cursorrules` file with version info

### 🚀 Immediate Actions (Next 30 mins)
1. **Create Supabase Project**
   - Go to supabase.com
   - Create new project "snapconnect"
   - Copy the SQL from `supabase-quick-setup.sql`
   - Run it in SQL editor

2. **Create GitHub Repo**
   ```bash
   gh repo create snapconnect --public
   # or manually on GitHub
   ```
   
   **IMMEDIATELY**: Create `.gitignore` from `gitignore-template.txt`
   - MUST include `mcp.json` line
   - Commit .gitignore BEFORE any other files

3. **New React Native Project**
   ```bash
   cd ~/Dropbox/gauntlet/cohort2
   npx create-expo-app snapconnect --template blank-typescript
   cd snapconnect
   ```

### 📸 Camera Setup (9:00-10:00 PM)
```bash
npx expo install expo-camera expo-media-library expo-image-picker
```

Basic camera component:
```tsx
import { Camera, CameraType } from 'expo-camera';
import { useState, useRef } from 'react';

export default function CameraScreen() {
  const [type, setType] = useState(CameraType.back);
  const [hasPermission, setHasPermission] = useState(null);
  const cameraRef = useRef(null);

  // Take photo
  const takePicture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      // Upload to Supabase here
    }
  };
}
```

### 🔐 Auth Setup (10:00-10:30 PM)
```bash
npm install @supabase/supabase-js
```

Quick auth:
```tsx
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  'YOUR_SUPABASE_URL',
  'YOUR_SUPABASE_ANON_KEY'
)

// Simple signup
const { user, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password'
})
```

### 📤 Send Snap (10:30-11:30 PM)
```tsx
// 1. Upload photo
const fileName = `${user.id}/${Date.now()}.jpg`;
const { data, error } = await supabase.storage
  .from('snaps')
  .upload(fileName, photo);

// 2. Get public URL
const { publicUrl } = supabase.storage
  .from('snaps')
  .getPublicUrl(fileName);

// 3. Create snap record
await supabase.from('snaps').insert({
  sender_id: user.id,
  recipient_id: selectedFriend,
  photo_url: publicUrl,
  expires_at: new Date(Date.now() + 10000) // 10 seconds
});
```

### 👀 View Snap (11:30 PM-12:00 AM)
```tsx
// Real-time subscription
supabase
  .from('snaps')
  .on('INSERT', (payload) => {
    if (payload.new.recipient_id === user.id) {
      // Show new snap notification
      showSnap(payload.new);
    }
  })
  .subscribe();

// Mark as viewed
const showSnap = async (snap) => {
  // Display image
  setCurrentSnap(snap);
  
  // Mark viewed after 1 second
  setTimeout(async () => {
    await supabase
      .from('snaps')
      .update({ viewed: true, viewed_at: new Date() })
      .eq('id', snap.id);
    
    // Hide snap
    setCurrentSnap(null);
  }, 1000);
};
```

### 🚀 Deploy (Before bed!)
```bash
# Quick web deploy for testing
npm run web

# Or use Expo publish
expo publish
```

## MVP Checklist by Midnight
- [ ] Supabase project created with tables
- [ ] GitHub repo created
- [ ] Camera takes photos
- [ ] User can sign up/login
- [ ] Photo uploads to Supabase
- [ ] Can send snap to hardcoded user
- [ ] Snap appears and disappears
- [ ] Basic UI that looks like Snapchat

## Simple UI Structure
```
LoginScreen -> CameraScreen -> PreviewScreen -> FriendsListScreen
                    ↓
              InboxScreen (view snaps)
```

Remember: SIMPLE IS BETTER for MVP! 