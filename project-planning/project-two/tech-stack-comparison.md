# Tech Stack Decision - SnapConnect

## Option A: React Native + Supabase
**Estimated MVP Time**: 8-10 hours

### Pros ✅
- **You have Supabase experience** (huge time saver)
- Supabase has real-time subscriptions built-in (perfect for chat)
- Supabase Storage handles images with automatic URLs
- Auth is simpler than Firebase
- You already did React Native tech demo (some familiarity)
- Expo Camera API is mature and well-documented
- Expo handles deployment easily

### Cons ❌
- Supabase real-time might have slight delay vs Firebase
- Less tutorials specifically for Snapchat-like features

### Quick Implementation Path
```javascript
// 1. Auth (30 min with Supabase)
const { user } = await supabase.auth.signUp({ email, password })

// 2. Camera (1 hour with Expo)
import { Camera } from 'expo-camera'

// 3. Upload photo (30 min)
await supabase.storage.from('snaps').upload(fileName, photo)

// 4. Send snap (1 hour)
await supabase.from('snaps').insert({
  sender_id: user.id,
  recipient_id: friendId,
  photo_url: url,
  expires_at: new Date(Date.now() + 10000) // 10 seconds
})

// 5. Real-time updates (30 min)
supabase.from('snaps').on('INSERT', handleNewSnap).subscribe()
```

## Option B: React Native + Firebase
**Estimated MVP Time**: 10-12 hours

### Pros ✅
- Firebase has tons of Snapchat clone tutorials
- Firestore real-time is instant
- Better for complex queries later
- Cloud Functions for automatic cleanup

### Cons ❌
- More complex setup than Supabase
- Auth is more complicated
- You'd need to learn Firebase (time cost)

## Option C: Flutter + Firebase
**Estimated MVP Time**: 12-15 hours

### Pros ✅
- Better performance for camera filters
- Single codebase for iOS/Android
- Firebase Flutter SDK is excellent

### Cons ❌
- **You'd need to learn Flutter** (huge time cost)
- Dart syntax learning curve
- Less time for actual features

---

## 🎯 RECOMMENDATION: React Native + Supabase

### Why?
1. **Time is critical** - You know Supabase already
2. **MVP in 8 hours** vs 12-15 with Flutter
3. **Real-time works great** for disappearing messages
4. **Simple deployment** with Expo

### MVP Architecture with Supabase
```
Tables:
- users (id, email, username)
- snaps (id, sender_id, recipient_id, photo_url, expires_at, viewed)
- friends (user_id, friend_id)

Storage:
- snaps/ bucket for photos

Real-time:
- Subscribe to snaps table for new messages
- Auto-delete with expires_at
```

### Tonight's Plan (8-12 PM)
- 8:00-8:30: Create Supabase project + tables
- 8:30-9:00: New React Native project with Expo
- 9:00-10:00: Camera functionality
- 10:00-11:00: Auth + upload photo
- 11:00-12:00: Send/receive disappearing photo

**This gets you to MVP fastest!** 