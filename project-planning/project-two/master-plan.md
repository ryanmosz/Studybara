# StudySnap Master Plan

## 🎯 Project Vision
Build a Snapchat clone with RAG-powered content generation that showcases AI enhancement in social media.

**Strategy**: Education-first approach - dominate academic use cases, let social features follow naturally. See education-first-strategy.md for details.

## 📋 Key Decisions Made
1. **Tech Stack**: React Native + Supabase ✅
2. **Strategy**: ONE perfect user story, not six mediocre ones ✅
3. **Code Principles**: AI-First approach ✅
   - 500-line file limit (split larger files)
   - Descriptive file headers with purpose
   - JSDoc/TSDoc for ALL functions
   - Functional programming patterns
   - Modular architecture
4. **Primary User Type**: Study Life Students ✅
5. **Primary User Story**: Smart Study Vault with Class Groups ✅

## 🎯 Strategic Opportunity: College Students
**Snapchat's Weakness**: Treats all content equally - study notes vanish like party pics
**Our Opportunity**: Smart academic content recognition and enhancement
**Key Insight**: Students need ephemerality for social, permanence for academic

**Viral Mechanism**: Class Groups - shared study vaults that create network effects
- Students organize into class-specific groups
- Everyone benefits from collective note-taking
- Natural 20-50 person viral loops per class
- "Join or miss the notes" pressure

## 🏗️ Implementation Phases

### Phase 1: MVP Foundation (June 23-24)
**Goal**: Working Snapchat clone by June 24, 8 PM

#### Core Features
- User authentication (email/password)
- Camera capture with mode toggle (Study/Social)
- Basic OCR for whiteboards/notes
- Class Groups creation and joining
- Shared study vault per group
- Send disappearing photos (social mode)
- Search study content
- **Study Sessions** - Plan and join real-world study meetups

#### Technical Structure
- `/screens` - Login, Camera, Groups, StudyVault, Social, StudySessions
- `/components` - CameraView, ModeToggle, OCRProcessor, GroupList, SessionCard
- `/lib` - Supabase client, OCR service, content classifier
- Database tables: users, snaps, groups, group_members, study_content, study_sessions, session_attendees

### Phase 2: RAG Excellence (June 25-27)
**Goal**: ONE amazing AI-powered feature

#### June 25 - RAG Setup Day
- Choose primary user story
- Set up AI infrastructure
- Design RAG architecture

#### June 26-27 - Implementation
- Build the feature to perfection
- Ensure < 3 second response times
- Polish UX until seamless

### Phase 3: Launch (June 28-29)
- Video demo creation
- User acquisition
- Final polish

## 🎨 Design Principles
- Snapchat-familiar UI (users know how to use it)
- RAG features feel magical, not forced
- Performance over features
- Mobile-first always

## 🚀 Next Actions
1. ~~Choose primary user type~~ ✅ Study Life Students
2. ~~Select primary user story~~ ✅ Class Groups + Study Vault
3. ~~Plan exact MVP feature set~~ ✅ Finalized - see user-stories-final.md
4. ~~Define data model~~ ✅ Complete - see data-model-design.md
5. ~~Design System decisions~~ ✅ Snapchat-style + dual color themes
6. **NOW**: Create new React Native project (see quick-start-build.md)
7. **NEXT**: Configure Cursor + set up Supabase
8. **THEN**: Build auth → camera → groups → messages
9. **GOAL**: Deploy by Tuesday 8 PM CT

## 📁 Project Structure Decisions
**Adopted from new-project-setup:**
- ✅ AI-first principles (see ai-first-coding-standards.md)
- ✅ Data model first approach
- 🔜 `.cursor/rules/` - Will create before coding starts
- 🔜 Phased development structure

**File Organization:**
- Maximum 500 lines per file
- Functional programming patterns
- Complete JSDoc documentation
- Modular architecture by feature

---

*This document is the single source of truth for project direction. Details live in supporting docs.* 