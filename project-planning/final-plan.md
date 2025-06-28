# Studybara Final Plan

## Overview
This document outlines the final design for Studybara, focusing on a streamlined feature set that delivers the core educational collaboration experience.

## Core Concept
- **Two main screens**: Camera and Group List
- **No ephemeral messaging** - all content is persistent
- **Education-focused** - built for study groups and collaborative learning
- **Document-centric** - emphasis on sharing and organizing study materials
- **AI-powered assistant** - RAG-based study tools for each group
- **Unified group model** - All interactions are "groups" (even 1-on-1 chats)

## Key Changes from Original Design
1. Simplified from 3 screens to 2 screens (removed middle screen)
2. Removed social/study mode distinction and theming
3. Kept day/night mode theming
4. Groups can be either multi-person groups or 1-on-1 chats
5. Added AI assistant functionality per group
6. Focus on document management and study tools

## User Stories (Revised)
1. **Organize study groups** - Create groups, add/remove members (creator only)
2. **Send messages to study groups** - Text, documents, handwritten notes, study date proposals
3. **Read messages from study groups** - View all message types, accept study dates
4. **Organize documents** - Store and access class materials with OCR for handwritten notes
5. **AI Study Assistant** - Question research partner, discuss topics, take quizzes based on group documents

## Screen Architecture

### Navigation Flow (ANSWERED)
- **Primary Navigation**: Swipe gesture between Camera and Group List screens
- **Quick Response Flow**: "Respond" button in group view → Opens Camera with that group pre-selected
- **Camera Slider Menu**: Shows all groups for message targeting
- **Two Message Initiation Paths**:
  1. From Group screen → Respond button → Camera (group pre-selected)
  2. From Camera screen → Slider menu → Select group(s)

### 1. Camera Screen
- Purpose: Capture and send photo/video messages to groups
- Features: 
  - Photo/video capture (one at a time)
  - Text caption can be added after capture
  - Slider menu showing all groups for selection
  - Send to single or multiple groups
  - NO document selection (camera only)
  - NO OCR processing (future feature)

### 2. Group List Screen  
- Purpose: Vertical list of all groups/chats
- Ordered by most recent activity
- New message notifications
- "Respond" button for quick camera access
- "+" or "Create Group" button for new groups
- "All Groups" section for discovering/joining groups
- Clicking a group opens 3 tabs:
  - Messages tab
  - Documents tab  
  - Assistant tab

## Group Details (3 Tabs)

### Messages Tab
- Display all group messages chronologically
- **All messages show**: Sender name + timestamp
- Message types:
  - Text: Show text content
  - Photos: Thumbnail + caption (click for full view)
  - Videos: Video thumbnail + caption (click to play)
  - Documents: Auto-generated "John uploaded 📄 [filename] at 2:30pm" (click to view)
- [MORE TO BE DETAILED]

### Documents Tab
- "Attach document" button for uploading text files (.txt only)
- **Upload requires**: Mandatory description
- **Document info shows**: Filename, uploader, timestamp, description
- **Organization**: Chronological list (newest first)
- When document uploaded, auto-posts notification to Messages tab
- [MORE TO BE DETAILED]

### Assistant Tab
- "Create Study Guide" button
- Study guide generation workflow:
  - Opens document selection screen
  - Shows all group documents (except previous study guides)
  - Checkboxes default to all selected
  - User can uncheck to exclude documents
  - Generated guide saved as new document
- Study guide format:
  - Section 1: Bullet-point outline of key topics
  - Section 2: Summary paragraphs
- RAG-based Q&A from document knowledge base (group-only scope)
- "Practice Questions" (tutoring-style quiz):
  - One question at a time
  - Multiple formats: multiple choice, fill-in-blank, open questions
  - Immediate feedback after each answer
  - User can continue or stop anytime
  - Optional: Direct questions to specific topics
  - No result tracking (practice only)

## What We Can Leverage from Existing Build

### Components We Can Reuse:
1. **Authentication System**
   - `LoginScreen.tsx` - Minor updates for simplified flow
   - `SignupScreen.tsx` - Add display name field
   - `useAuth.ts` hook - Works as-is
   - Supabase auth client - Already configured

2. **Theme System**
   - `ThemeContext.tsx` - Remove mode logic, keep theme switching
   - `themes.ts` - Use existing day/night color schemes
   - Theme toggle component - Move to camera slider menu

3. **Camera Module**
   - `CameraView.tsx` - Core camera functionality works
   - `useCamera.ts` - Photo/video capture logic
   - Preview functionality - Already built

4. **Storage Service**
   - `storageService.ts` - File upload logic ready
   - Supabase storage buckets - Already configured

5. **Database Structure** (partial)
   - Users table - Exists
   - Basic auth setup - Complete

### Components to Build New:
1. **Group Management**
   - Group creation/joining UI
   - Group list with "All Groups" section
   - Group member management

2. **Messaging System**
   - Message display with sender/timestamp
   - Real-time subscriptions setup
   - Document auto-notification messages

3. **Navigation**
   - Swipe navigation between Camera/Groups
   - 3-tab layout for group details
   - Quick response flow

4. **Documents Feature**
   - Documents tab UI
   - Upload with description
   - Chronological document list

5. **AI Assistant**
   - Assistant tab UI
   - Study guide generation with doc selection
   - Practice questions interface
   - RAG integration with OpenAI

6. **UI Components**
   - User avatars (letter circles)
   - Loading spinner overlay
   - Blue dot unread indicator

### Database Schema Updates Needed:
- Groups table
- Group members table
- Messages table (unified for all content)
- Documents metadata table
- Study guides table (as documents)

## Implementation Roadmap

### Phase 1: Foundation (Week 1, Days 1-2)
1. Clean up existing code (remove social/study mode logic)
2. Update theme system for manual toggle only
3. Create new database schema
4. Set up group management tables

### Phase 2: Core Features (Week 1, Days 3-5)
1. Build Groups List screen with navigation
2. Implement group creation/joining
3. Add real-time message system
4. Create 3-tab group layout

### Phase 3: Content Sharing (Week 1, Days 6-7)
1. Update camera flow for group selection
2. Build Documents tab with upload
3. Implement auto-notification messages
4. Add loading states

### Phase 4: AI Assistant (Week 2, Days 1-3)
1. Create Assistant tab UI
2. Implement RAG with group documents
3. Build study guide generation
4. Add practice questions feature

### Phase 5: Polish & Testing (Week 2, Days 4-5)
1. Test all real-time features
2. Verify navigation flows
3. Fix any UI issues
4. Prepare for demo

## Next Steps
- Review existing codebase to identify exact reuse opportunities
- Create detailed task list based on this plan
- Begin Phase 1 implementation

## Questions to Clarify

### Screen Flow & Navigation
1. **Navigation between camera and group list** - How do users switch between the two main screens? Tabs at bottom? Swipe gesture? ✓ ANSWERED: Swipe gesture

2. **Camera workflow** - After capturing/selecting content on camera screen, how does the user select which group(s) to send to? Is there a preview/confirm step? ✓ ANSWERED: One message at a time, can add text after capture, groups selected via slider menu

2b. **Document sharing workflow** - Since camera is photo/video only, how do users share text documents with groups? ✓ ANSWERED: "Attach document" button in Documents tab

3. **Group creation** - Where/how do users create new groups? Is this on the group list screen? ✓ ANSWERED: "+" button on Group List screen, minimal info needed (just members), optional name/description

3b. **Group visibility** - Where do users see/join groups they're not already in? Is there a discovery screen? ✓ ANSWERED: "All Groups" section in Group List screen

### Group List Screen
4. ~~**Group display** - What information shows in each group item? (Name, last message preview, unread count, last activity time?)~~ ✓ ANSWERED: Just group name + blue dot for unread (minimal approach)

5. ~~**Group types** - How are 1-on-1 chats visually distinguished from multi-person groups?~~ ✓ SKIPPED: Keep it simple - all groups look the same

6. ~~**Notifications** - What does the "new message notification" look like? Badge? Color change?~~ ✓ ANSWERED: Blue dot for unread

### Messages Tab
7. ~~**Message types** - For simplest implementation, how should different message types display?~~ ✓ ANSWERED: Text shows text, media shows thumbnails, documents show filename + icon

8. ~~**Document handling** - When a document is shared, does it automatically go to the Documents tab, or does the recipient choose?~~ ✓ ANSWERED: Documents only uploaded via Documents tab, auto-generates message notification

8b. ~~**Document notification format** - What should the auto-generated message say when a document is uploaded?~~ ✓ ANSWERED: "John uploaded 📄 [filename] at 2:30pm"

9. ~~**Video display** - You mentioned a "top bar with sliding user icons like Instagram for incoming videos" - can you clarify this feature?~~ ✓ REMOVED: Not needed for MVP simplicity

### Documents Tab  
10. ~~**Document organization** - How are documents organized? By date? By sender? Can users create folders?~~ ✓ ANSWERED: Simple chronological list (newest first)

11. ~~**Document types** - What file types are supported? PDFs, images, Word docs?~~ ✓ ANSWERED: Just .txt files for maximum simplicity

12. ~~**OCR functionality** - Is OCR automatic for handwritten notes, or user-triggered?~~ ✓ REMOVED: No OCR for MVP

### Assistant Tab
13. ~~**RAG implementation** - Should the assistant only use documents from that specific group, or can it access the user's entire document store?~~ ✓ ANSWERED: Group-only scope for privacy and focus

14. ~~**Study guide format** - What should generated study guides look like? Outline? Q&A format?~~ ✓ ANSWERED: Bullet outline + summary paragraphs

15. ~~**Quiz functionality** - Multiple choice? Fill in the blank? How are quiz results tracked?~~ ✓ ANSWERED: Mixed formats, one at a time, tutoring-style with immediate feedback, no tracking

### Technical Considerations
16. ~~**User authentication** - Are we keeping the existing auth system?~~ ✓ ANSWERED: Keep Supabase email/password auth, all users visible to all

17. ~~**Real-time updates** - Should messages/documents appear in real-time, or on refresh?~~ ✓ ANSWERED: Use Supabase real-time subscriptions for better UX

18. ~~**Storage limits** - Any limits on document storage per user/group?~~ ✓ ANSWERED: Natural Supabase free tier limits, no artificial caps for MVP

### UI/UX
19. ~~**Theme system** - For day/night mode, should we use the existing theme context or redesign?~~ ✓ ANSWERED: Reuse existing theme system with manual toggle in camera slider menu

20. ~~**Loading states** - How should we handle loading states for document uploads, AI responses?~~ ✓ ANSWERED: Simple spinner overlay with text ("Uploading..." / "Generating...")

### Group Management (ANSWERED)
- **Creation**: "+" button on Group List screen
- **Required info**: Initial members only
- **Optional info**: Group name, description (editable by creator)
- **2-person groups**: Select one other user from user list, they auto-join (no acceptance needed)
- **Visibility**: All groups visible to all users (MVP simplicity)
- **Discovery**: "All Groups" section in Group List screen
- **Joining**: Users can join any group; 2-person groups auto-join on creation
- **Leaving**: Users can leave groups (removes from their list)

### Assistant Configuration (ANSWERED)
- **RAG Scope**: Group-only documents (no cross-group access)
- **Privacy**: Each group's assistant only knows about that group's documents
- **Study Guide Creation**:
  - Document selection screen with checkboxes
  - All docs selected by default (user unchecks to exclude)
  - Previous study guides excluded from selection
  - Generated guide saved as group document
  - Shows creator name and timestamp
- **Practice Questions (Quiz)**:
  - Tutoring-style, one question at a time
  - Mixed question formats
  - Immediate feedback
  - Continue/stop anytime
  - Can focus on specific topics

### Group Display (ANSWERED)
- **List items**: Group name only + blue dot for unread messages
- **Join flow**: Click unjoined group → Join button → Group appears in user's list
- **No preview**: Must join group to see content 

### Message Display (ANSWERED)
- **Text messages**: Show full text
- **Photos**: Thumbnail + caption, click for full view
- **Videos**: Video thumbnail + caption, click to play
- **Documents**: Auto-generated message with filename, click to view
- **All messages include**: Sender name + timestamp
- **Document workflow**: Upload only via Documents tab with mandatory description

### Document Upload (ANSWERED)
- **Required fields**: File + description
- **Auto-message format**: "John uploaded 📄 [filename] at 2:30pm"
- **Documents tab shows**: Filename, uploader, timestamp, description

### Document Organization (ANSWERED)
- **Display**: Chronological list, newest first
- **No folders**: Keep it simple for MVP
- **File types**: .txt files only

### User System (ANSWERED)
- **Auth**: Supabase email/password
- **User list**: All users visible to all users (MVP simplicity)
- **Avatars**: Circle with first letter of display name
- **Profiles**: No profile pics or extended profiles for MVP

### Real-time Updates (ANSWERED)
- **Implementation**: Supabase real-time subscriptions
- **Scope**: Messages and documents appear instantly
- **Subscriptions**: Per group when viewing

### Storage (ANSWERED)
- **Limits**: Natural Supabase free tier limits
- **No artificial caps**: Text files are small enough
- **Future consideration**: Will revisit when scaling beyond test users

### Theme System (ANSWERED)
- **Implementation**: Reuse existing theme context
- **Toggle**: Manual switch (not automatic day/night)
- **Location**: In camera slider menu
- **Modes**: Keep day/night themes but user controls

### Loading States (ANSWERED)
- **Implementation**: Simple spinner overlay
- **Text**: "Uploading..." for media/docs, "Generating..." for AI
- **No progress bars**: Keep it minimal
- **Block interaction**: Overlay prevents other actions during processing

## Next Steps
- Answer clarifying questions
- Detail each screen's functionality
- Map existing components to new design
- Identify new components needed
- Create implementation timeline 