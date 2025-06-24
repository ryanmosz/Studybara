# SnapConnect User Stories - FINAL LOCKED ✅

## 🎯 Core Principle: Build Once, Use Twice
Every feature works in both Study Mode and Social Mode - same UI, different destination.

## 📋 Finalized User Stories

### 1. **Dual-Mode Camera System** ✅
**User Story**: "As a user, I want to capture and share photos, videos, and text messages that either disappear (social mode) or get saved to the group vault (study mode)"

**Features**:
- Camera with photo AND video capture
- Text messaging overlay on media
- Study Mode → Content saved to group vault with OCR
- Social Mode → Content disappears after viewing
- 2-3 simple filters/effects
- Clear mode toggle UI

### 2. **Class Groups & Study Vault** ✅
**User Story**: "As a student, I want to join class-specific groups where study content is automatically organized and searchable"

**Features**:
- Create/join groups with invite codes
- Shared vault for study-mode content
- Search within each group
- See who contributed what
- Group member list

### 3. **Ephemeral Social Messaging** ✅
**User Story**: "As a user, I want to send disappearing photos, videos, and text messages to friends for social interactions"

**Features**:
- Send photos/videos/text to friends
- Content disappears after viewing
- Friend system (add/remove)
- See who viewed your content
- Uses same camera/messaging UI as study mode

### 4. **Smart Content Detection with OCR** ✅
**User Story**: "As a student, I want the app to automatically detect and process academic content like whiteboards and notes"

**Features**:
- OCR for text extraction in study mode
- Auto-detect whiteboards/notes
- Make extracted text searchable
- Tag content by type (whiteboard, notes, textbook)

### 5. **Study Sessions Planning** ✅
**User Story**: "As a student, I want to coordinate real-world study meetups with my classmates"

**Features**:
- Create sessions with time/location
- See upcoming sessions in groups
- Join/leave sessions
- Auto-hide past sessions

### 6. **Authentication & Profiles** ✅
**User Story**: "As a user, I need to create an account and manage my profile"

**Features**:
- Email/password auth
- Username and profile setup
- Friend management
- Group management

## 🔧 Shared Components Strategy

### Camera Component
```typescript
// Same camera for both modes
<Camera 
  mode={currentMode} // 'study' | 'social'
  onCapture={(media) => {
    if (currentMode === 'study') {
      saveToVault(media);
      processOCR(media);
    } else {
      sendEphemeral(media);
    }
  }}
/>
```

### Message Composer
- Photo + Video + Text in one interface
- Mode determines persistence
- Filters work everywhere

### Content Viewer
- Unified viewing experience
- Mode determines if deletable

## 📱 Navigation Structure
```
[Camera] [Groups] [Friends] [Vault] [Profile]
    ↓        ↓        ↓        ↓        ↓
  Capture  My Groups  Friend   Study   Settings
  Screen    + Join     List    Content
```

## 🎯 MVP Implementation Order
1. **Auth System** - Foundation
2. **Camera (Photo/Video/Text)** - Core feature
3. **Mode Toggle** - Key differentiator  
4. **Groups** - Viral mechanism
5. **Friends** - Social features
6. **OCR** - Study enhancement
7. **Filters** - Polish
8. **Study Sessions** - If time

## 📊 Database Tables Needed
- `profiles` (extends auth.users)
- `class_groups`
- `group_members`
- `study_content` (permanent storage)
- `messages` (ephemeral content)
- `friends`
- `study_sessions`
- `session_attendees`

## ✅ Success Criteria for MVP
- [ ] User can toggle between Study/Social modes
- [ ] Camera captures photos, videos, text
- [ ] Study content saved with OCR to group vault
- [ ] Social content disappears after viewing
- [ ] Groups are joinable and searchable
- [ ] At least 2 filters/effects work
- [ ] Clean, intuitive UI

---

*These user stories are LOCKED. Next: Data Model Design.* 