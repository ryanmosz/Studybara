# Agent Handoff - StudySnap Project

## 🎯 Current Status
**Time**: Sunday, January 19, 2025, 5:20 PM CT
**Status**: All planning complete, ready to start implementation
**Deadline**: Tuesday 8 PM CT (MVP must be deployed)

## 📍 Where We Are Now
1. **Planning Phase**: ✅ COMPLETE
   - All user stories finalized
   - Data model designed
   - UI/UX decisions made
   - Tech stack chosen

2. **Current Directory**: `/Users/ryan/Dropbox/gauntlet/cohort2/proj2-react-native test`
   - ⚠️ This is just a TECH DEMO, not the actual project
   - Has space in name (problematic)
   - Running Expo app is for testing only

3. **Next Steps**: Configuration & Setup
   - Need to complete setup tasks
   - Create NEW StudySnap project in clean directory
   - Begin implementation

## 🏗️ Project Overview

### Name: **StudySnap** (not SnapConnect)
- Snapchat clone with education-first features
- Dual-mode camera: Study Mode & Social Mode
- Target users: College students

### Core Features
1. **Dual-Mode Camera** - Photo/video/text that either saves (study) or disappears (social)
2. **Class Groups** - Viral mechanism, shared study vaults
3. **OCR** - Extract text from whiteboards/notes
4. **Ephemeral Social** - Disappearing messages for friends

### Tech Stack
- **Frontend**: React Native + Expo
- **Backend**: Supabase
- **UI Library**: gluestack-ui
- **Languages**: TypeScript

## 📁 Key Documentation Files

### Must Read First
1. **`project-planning/project-two/setup-checklist.md`** - Do this FIRST
2. **`project-planning/project-two/status-tracker.md`** - Current progress
3. **`project-planning/project-two/quick-start-build.md`** - Implementation guide

### Planning Documents
- **`user-stories-final.md`** - Locked feature scope
- **`data-model-design.md`** - Database schema (unified messages table)
- **`ui-design-decisions.md`** - Snapchat-style with custom colors
- **`color-themes.js`** - User's chosen color palettes

### Database
- **`supabase-quick-setup.sql`** - Complete schema ready to run

## 🎨 Design Decisions Made

### Color Palettes (User Chosen)
**Study Mode**: `#FFFFFF`, `#00171F`, `#003459`, `#007EA7`, `#00A8E8`
**Social Mode**: `#0C0F0A`, `#FF206E`, `#FBFF12`, `#41EAD4`, `#FFFFFF`

### UI Approach
- Snapchat-style navigation
- Clear mode differentiation via colors
- Swipe between screens

## ⚠️ Critical Tasks Before Coding

1. **Configure Cursor Docs** (Settings > Features > Docs)
   - Add: Expo SDK 53, React Native 0.79.4, Supabase JS v2, Gluestack UI

2. **Create Supabase Project**
   - Run SQL from `supabase-quick-setup.sql`
   - Get API keys

3. **Set up MCP Integration**
   - See `mcp-supabase-setup.md`
   - NEVER commit mcp.json

4. **Create GitHub Repo**
   - Name: StudySnap
   - Public repository

5. **Create NEW Project**
   ```bash
   cd ~/Desktop  # NO SPACES in path
   npx create-expo-app studysnap --template blank-typescript
   cd studysnap
   ```

## 🚀 Implementation Priority
1. Auth system (3-4 hours)
2. Camera with mode toggle (4-5 hours)
3. Navigation (2 hours)
4. Groups (4-5 hours)
5. Messages (4-5 hours)
6. OCR (3-4 hours)
7. Polish (remaining time)

## 🔴 Important Notes
- Current running app is NOT StudySnap, just a test
- Must create project in directory WITHOUT spaces
- Tuesday 8 PM deadline is non-negotiable
- Focus on MVP features only
- Use unified messages table for both modes

## 📞 Questions User Had
- Wanted to name it StudySnap (not SnapConnect)
- Provided specific color palettes
- Emphasized dual-use features (same UI, different modes)
- Wants video recording included

## 🎯 Success Criteria for Tuesday
- [ ] Deployed and accessible
- [ ] User auth working
- [ ] Camera with Study/Social modes
- [ ] Groups functional
- [ ] OCR processing study content
- [ ] Social content disappearing
- [ ] GitHub repo public

## 💻 Current Terminal State
- Shell is in: `/Users/ryan/Dropbox/gauntlet/cohort2/proj2-react-native test`
- Running process: Expo development server (tech demo)
- User's shell: fish
- May need to Ctrl+C to stop current process

## 📂 Files Created This Session
All in `project-planning/project-two/`:
- `setup-checklist.md` - Detailed setup steps
- `user-stories-final.md` - Finalized features
- `data-model-design.md` - Database architecture
- `ui-design-decisions.md` - UI/UX approach
- `color-themes.js` - Theme configuration
- `study-sessions-feature.md` - Meetup feature spec
- `class-groups-feature.md` - Viral mechanism
- `education-first-strategy.md` - Growth strategy
- Plus many other planning documents

## 🚨 CRITICAL TECH STACK UPDATE - USE THESE VERSIONS

The project documentation references older versions. Use these ACTUAL versions:

### Core Framework
- **Expo SDK**: 53.0.12 (NOT SDK 50)
- **React Native**: 0.79.4 (NOT 0.73)
- **React**: 19.1.0 (latest stable)
- **TypeScript**: 5.8.3

### Core Dependencies to Install
```bash
# After creating React Native project, install these exact versions:
npm install react@19.1.0 --save-exact  # Update React first if needed

# Core dependencies
npm install @supabase/supabase-js@^2.50.0
npm install @gluestack-ui/themed@^1.1.73 @gluestack-style/react@^1.0.57
npm install react-native-svg@^15.12.0 react-native-safe-area-context@^5.5.0
npm install expo-camera@^16.1.8 expo-media-library@^17.1.7 expo-image-picker@^16.1.4
npm install @react-navigation/native@^7.1.14 @react-navigation/native-stack@^7.3.21
npm install react-native-screens@^4.11.1 react-native-gesture-handler@^2.26.0
npm install react-native-uuid@^2.0.3

# State management and forms (as per original plan)
npm install zustand@^5.0.5
npm install @tanstack/react-query@^5.81.2
npm install react-hook-form@^7.58.1 zod@^3.25.67
npm install react-native-reanimated@^3.18.0
npm install @react-native-async-storage/async-storage@^2.2.0
```

### Documentation Updates Needed
- All references to "Expo SDK 50" should be "Expo SDK 53"
- All references to "React Native 0.73" should be "React Native 0.79.4"
- Gluestack UI is used instead of NativeBase

## 🧠 Memory Bank Note
User is aware of Cursor's memory bank system for AI continuity. The project planning structure was designed with this in mind. Key context documents exist but memory bank files themselves were not created yet.

---

**Ready to continue? Start with the setup checklist in project-planning/project-two/setup-checklist.md** 