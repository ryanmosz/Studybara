# SnapConnect Master Context Document

## Project Identity
- **Name**: SnapConnect
- **Tagline**: "Share Moments. Disappear. Discover More."
- **Type**: Snapchat Clone with RAG Enhancement
- **Current Status**: Planning Phase (Monday Evening, ~7:00 PM CT)

## Critical Timeline Facts
- **Sprint Start**: Monday 6:00 PM CT
- **MVP Deadline**: Tuesday 8:00 PM CT (26 hours from start)
- **Building Complete**: Friday 8:00 PM CT (98 hours from start)
- **Final Submission**: Sunday 8:00 PM CT (122 hours from start)
- **Time Commitment**: Full-time+ (8-12 hours/day)
- **All deadlines are FIRM and unmissable**

## Project Phases (OFFICIAL)
### Phase 1: Core Clone (Days 1-3)
Build complete ephemeral messaging platform with:
- Real-time photo/video sharing with disappearing messages
- Simple camera effects (AR filters are stretch goal)
- User authentication and friend management
- Stories and group messaging functionality
- Core social features matching Snapchat's experience

### Phase 2: RAG Enhancement (Days 4-7)
Transform clone with advanced RAG capabilities:
- Personalized content generation based on user interests/history
- Intelligent caption and story suggestions using RAG
- Context-aware friend and content recommendations
- AI-generated content ideas and prompts
- **Tailored to chosen user niche** (decision needed)

**Ultimate Goal**: Create a BETTER Snapchat built with RAG-first principles

### Primary User Type (MUST DECIDE BY WEDNESDAY)
Choose ONE:
1. **Content Creators** - Building personal brands
2. **Social Connectors** - Sharing moments with friends
3. **Interest Enthusiasts** - Passionate about specific topics

Note: RAG features NOT needed for Tuesday check-in

## Required Deliverables (Sunday 8 PM)
1. **GitHub Repository**: Public repo with complete source code and documentation
2. **Video Demo**: 5-minute walkthrough showcasing RAG features and core functionality
3. **Deployed Application**: Working app with public URL
4. **BrainLift Document**: Documentation of RAG learning and implementation
5. **Social Media Post**: X/LinkedIn post about the project

## Technical Context
- **Tech Demo Status**: Previous React Native app (login/main screens) was JUST A DEMO - not part of actual project
- **Starting Fresh**: Need to build actual Snapchat clone from scratch
- **Tech Stack**: TBD based on requirements
- **Known Issue**: Directory name has space ("proj2-react-native test") - may cause issues

## Core Features Required (Phase 1)
1. **Camera/Media**:
   - Photo/video capture
   - Disappearing messages
   - AR filters and effects

2. **Social Features**:
   - User authentication
   - Friend management
   - Stories
   - Group messaging

3. **Core UX**:
   - Ephemeral content
   - Real-time sharing
   - Snapchat-like experience

## RAG Enhancement Features (Phase 2)
1. **Personalization**:
   - Content generation based on user data
   - Interest-based recommendations

2. **AI Assistance**:
   - Intelligent caption suggestions
   - Story creation help
   - Content ideas and prompts

3. **Smart Features**:
   - Context-aware recommendations
   - Friend suggestions
   - Content discovery

## MVP Strategy (Tuesday 8 PM)
- **Critical**: Must have basic photo sharing working
- **Minimum**: Auth + camera + send photo that disappears
- **Nice to have**: Basic friend system
- **Can wait**: AR filters, stories, groups (add Wed-Fri)
- **Key**: Show it's a Snapchat clone foundation

## Current Project Structure
```
proj2-react-native test/
├── project-planning/
│   ├── memory-bank/ (moved here)
│   │   └── snapconnect-master-context.md (this file)
│   ├── template/
│   └── project-two/
├── App.tsx (TECH DEMO ONLY - not part of project)
└── [Other files from tech demo]
```

## Key Decisions Made/Needed
1. **Tech Stack**: ✅ React Native + Supabase (decided)
2. **MVP Scope**: ✅ Defined - auth, camera, disappearing photos
3. **Primary User Type**: ❌ Need to choose by Wednesday
   - Content Creators
   - Social Connectors
   - Interest Enthusiasts

## ⚠️ CRITICAL: Known Issues & Setup
1. **Video Recording in React Native**: Recent API changes since Expo 49 causing issues
2. **MUST DO**: Add versioned docs to Cursor to avoid outdated code
   - Add Expo SDK 53 docs
   - Add React Native 0.79.4 docs
   - Add Supabase JS v2 docs
3. **NEW: MCP Supabase Integration**: Direct database access from Cursor
   - Get personal access token
   - Configure mcp.json
   - NEVER commit mcp.json to git

## Immediate Priorities (Monday Night)
1. ✅ Understand project requirements
2. Choose tech stack for rapid development
3. Set up new project (not using tech demo)
4. Create GitHub repository
5. Build basic camera + auth by midnight

## Phase 1 Priorities (Mon-Wed)
- Monday Night: Setup + basic camera
- Tuesday: Auth + send disappearing photo (MVP)
- Wednesday: Friends + stories

## Questions Resolved
- ✅ This is a Snapchat CLONE, not just inspired by
- ✅ Must match core Snapchat features first
- ✅ RAG comes after core features work
- ✅ Previous React Native app was just practice

## Working Principles
- Build Snapchat clone FIRST, enhance with RAG SECOND
- MVP must clearly be a Snapchat-like app
- Speed is critical - use existing solutions where possible
- Core features before fancy features

---
*Last Updated: Monday Evening, Requirements Clarified* 