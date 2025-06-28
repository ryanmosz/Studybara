# Studybara User Stories - FINAL v2 ✅

## 🎯 Core Principle: Education-First Camera App
A Snapchat-like interface focused on collaborative studying with AI-powered assistance.

## 📋 Finalized User Stories (Updated for Final Design)

### 1. **Camera-Based Content Sharing** ✅
**User Story**: "As a student, I want to quickly capture and share photos/videos with my study groups to collaborate on academic content"

**Features**:
- Camera with photo AND video capture
- Text caption overlay on media
- Group selection from camera slider menu
- All content is persistent (no disappearing messages)
- Manual day/night theme toggle in camera menu
- Respond button for quick camera access from groups

### 2. **Document Management** ✅
**User Story**: "As a student, I want to upload and organize study documents for my groups"

**Features**:
- Upload .txt documents with mandatory descriptions
- Documents appear in chronological list
- Auto-generates message notification when uploaded
- Documents are group-specific
- View document content in app

### 3. **Real-Time Messaging** ✅
**User Story**: "As a student, I want to see messages and content from my groups instantly"

**Features**:
- Real-time message updates via Supabase
- All messages show sender name and timestamp
- Support for text, photo, video, and document messages
- Messages persist permanently
- Chronological message display

### 4. **Study Guide Generation** ✅
**User Story**: "As a student, I want to create study guides from the collective knowledge of the group"

**Features**:
- Generate study guides from selected documents
- All group documents checked by default
- Exclude previous study guides from generation
- Bullet outline + summary paragraph format
- Generated guides saved as new documents
- Available to all group members

### 5. **Conversational Learning Assistant** ✅
**User Story**: "As a student, I want to learn through natural conversation with a virtual teaching assistant that helps me learn given the context of the knowledge base of my study group"

**Features**:
- Group-specific AI assistant (privacy maintained)
- Natural Q&A based on group documents (RAG)
- Practice questions with immediate feedback
- Multiple question formats (MC, fill-blank, open)
- Tutoring-style explanations
- No tracking/grades - just practice

### 6. **Simple User System** ✅
**User Story**: "As a user, I need a simple way to join and interact with others"

**Features**:
- Email/password authentication
- All users visible to all users (MVP simplicity)
- Letter-based avatars (no profile pics)
- Display name for identification

## 🔧 Technical Architecture

### Two-Screen Design
```
[Camera Screen] ←→ [Group List Screen]
     ↓                    ↓
 Capture/Send         Groups → Details (3 tabs)
                               - Messages
                               - Documents  
                               - Assistant
```

### Navigation Flow
- Swipe between Camera and Group List
- Tap group to see 3-tab detail view
- Respond button → Camera with group pre-selected
- All modals and overlays for additional features

## 📱 Key UI Components
- Group list with unread indicators
- 3-tab group detail layout
- Camera with group selection slider
- Document upload interface
- AI chat interface
- Loading spinners (simple overlay style)

## 🎯 MVP Implementation Order
1. **Foundation** - Clean existing code, update schema
2. **Core Features** - Groups, messaging, navigation
3. **Content Sharing** - Camera integration, documents
4. **AI Assistant** - RAG, study guides, practice questions
5. **Polish & Testing** - UI refinement, error handling

## 📊 Database Tables (Simplified)
- `profiles` (extends auth.users)
- `groups` (includes is_direct_message flag)
- `group_members`
- `messages` (unified for all content types)
- `documents` (metadata for uploaded files)

## ✅ Success Criteria for MVP
- [ ] Users can create and join groups
- [ ] Camera captures and sends to groups
- [ ] Messages appear in real-time
- [ ] Documents upload and display correctly
- [ ] AI assistant answers questions from documents
- [ ] Study guides generate from documents
- [ ] Practice questions work with feedback
- [ ] Clean, intuitive swipe navigation

## 🚫 Out of Scope for MVP
- OCR text extraction (future feature)
- Profile pictures
- Video calls
- File types beyond .txt
- Grade tracking
- Cross-group document access
- Offline mode

---

*These user stories reflect the final simplified design focused on educational collaboration.* 