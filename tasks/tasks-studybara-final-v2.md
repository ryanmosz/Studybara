# Studybara Final MVP Task List (v2 - UI First)

## Relevant Files

### Existing Components to Reuse
- `src/screens/auth/LoginScreen.tsx` - Minor updates for simplified flow
- `src/screens/auth/SignupScreen.tsx` - Add display name field
- `src/contexts/AuthContext.tsx` - Works as-is
- `src/contexts/ThemeContext.tsx` - Remove mode logic, keep theme switching
- `src/constants/themes.ts` - Use existing day/night color schemes
- `src/components/camera/CameraView.tsx` - Core camera functionality
- `src/hooks/useCamera.ts` - Photo/video capture logic
- `src/hooks/useAuth.ts` - Authentication state management
- `src/services/supabase.ts` - Supabase client configuration
- `.env.local` - Environment variables for API keys

### New Components to Build
- `src/screens/main/GroupListScreen.tsx` - Main group list interface
- `src/screens/main/GroupDetailScreen.tsx` - 3-tab group view
- `src/screens/main/CameraScreen.tsx` - Camera with group selection
- `src/components/groups/CreateGroupModal.tsx` - Group creation interface
- `src/components/groups/AllGroupsSection.tsx` - Group discovery
- `src/components/messages/MessageList.tsx` - Message display
- `src/components/documents/DocumentsList.tsx` - Document management
- `src/components/documents/DocumentUpload.tsx` - Upload interface
- `src/components/assistant/AssistantTab.tsx` - AI assistant interface
- `src/components/assistant/StudyGuideGenerator.tsx` - Study guide creation
- `src/components/assistant/PracticeQuestions.tsx` - Quiz interface
- `src/services/openai.ts` - OpenAI integration for RAG
- `src/services/documents.ts` - Document management service
- `src/hooks/useGroups.ts` - Group management hook
- `src/hooks/useMessages.ts` - Real-time messaging hook
- `src/hooks/useDocuments.ts` - Document operations hook
- `src/navigation/SwipeNavigator.tsx` - Swipe navigation between screens

### Database Schema Files
- `supabase/migrations/001_groups.sql` - Groups and members tables
- `supabase/migrations/002_messages.sql` - Messages table
- `supabase/migrations/003_documents.sql` - Documents metadata
- `supabase/migrations/004_realtime.sql` - Real-time subscriptions

### Notes
- UI-first approach: Build all screens and components with placeholders first
- Focus on 2-screen architecture with swipe navigation
- All content is persistent (no ephemeral messaging)
- Groups handle both multi-person and 1-on-1 chats
- Theme toggle is manual (in camera slider menu)
- OpenAI API key needed for assistant features

## Tasks

### Phase 1: Foundation & UI (Days 1-3)
- [x] T101 Review and Clean Existing Code
  - [x] T101.1 Remove social/study mode logic from components
  - [x] T101.2 Update ThemeContext for manual toggle only
  - [x] T101.3 Remove ModeToggle component references
  - [x] T101.4 Update theme types and interfaces
  - [x] T101.5 Test auth flow still works
- [x] T102 Update Database Schema
  - [x] T102.1 Create groups table migration
  - [x] T102.2 Create group_members table migration
  - [x] T102.3 Create unified messages table migration
  - [x] T102.4 Create documents table migration
  - [x] T102.5 Run migrations and verify schema
  - [x] T102.6 Update TypeScript database types
- [x] T103 Set Up Navigation Structure
  - [x] T103.1 Install gesture handler dependencies (SKIPPED - already installed)
  - [x] T103.2 Create SwipeNavigator component (SKIPPED - using existing SwipeableScreens)
  - [x] T103.3 Set up 2-screen navigation flow
  - [x] T103.4 Test swipe gestures work smoothly
- [ ] T104 Build Complete UI Structure (NEW)
  - [ ] T104.1 Create all main screens with placeholder content
  - [ ] T104.2 Build GroupListScreen UI with mock data
  - [ ] T104.3 Create GroupDetailScreen with 3-tab layout
  - [ ] T104.4 Design Messages tab interface
  - [ ] T104.5 Design Documents tab interface
  - [ ] T104.6 Design Assistant tab interface
  - [ ] T104.7 Build CameraScreen UI with controls
  - [ ] T104.8 Create all modals and overlays
  - [ ] T104.9 Add empty states and loading placeholders
  - [ ] T104.10 Test complete UI navigation flow

### Phase 2: Core Features (Days 4-5)
- [ ] T201 Implement Group Management Backend
  - [ ] T201.1 Implement useGroups hook with Supabase
  - [ ] T201.2 Connect group creation modal to backend
  - [ ] T201.3 Wire up group joining functionality
  - [ ] T201.4 Implement leave group feature
  - [ ] T201.5 Add real-time group updates
  - [ ] T201.6 Connect blue dot unread indicators
  - [ ] T201.7 Test group operations with real data
- [ ] T202 Wire Up Messaging System
  - [ ] T202.1 Create messages service with Supabase
  - [ ] T202.2 Connect MessageList to real data
  - [ ] T202.3 Add real-time subscription setup
  - [ ] T202.4 Implement message sending from camera
  - [ ] T202.5 Add message type handling
  - [ ] T202.6 Test real-time message updates
- [ ] T203 Activate Navigation Features
  - [ ] T203.1 Connect group list to group details navigation
  - [ ] T203.2 Wire up "Respond" button to camera
  - [ ] T203.3 Implement group context passing
  - [ ] T203.4 Test complete navigation flow

### Phase 3: Content Sharing (Days 6-7)
- [ ] T301 Activate Camera Functionality
  - [ ] T301.1 Connect camera capture to existing UI
  - [ ] T301.2 Wire up group selection in slider menu
  - [ ] T301.3 Implement caption functionality
  - [ ] T301.4 Connect send button to message service
  - [ ] T301.5 Add theme toggle functionality
  - [ ] T301.6 Test photo/video capture and sending
- [ ] T302 Activate Documents Feature
  - [ ] T302.1 Implement document upload service
  - [ ] T302.2 Connect upload UI to backend
  - [ ] T302.3 Wire up document list display
  - [ ] T302.4 Implement auto-message generation
  - [ ] T302.5 Add document viewer functionality
  - [ ] T302.6 Test document management flow
- [ ] T303 Complete Response Flow
  - [ ] T303.1 Finalize respond button behavior
  - [ ] T303.2 Implement group pre-selection
  - [ ] T303.3 Test quick response workflow

### Phase 4: AI Assistant (Days 8-10)
- [ ] T401 Set Up OpenAI Integration
  - [ ] T401.1 Add OpenAI API key to environment
  - [ ] T401.2 Create OpenAI service wrapper
  - [ ] T401.3 Implement document vectorization
  - [ ] T401.4 Set up RAG retrieval logic
  - [ ] T401.5 Test basic API connectivity
- [ ] T402 Activate Assistant Tab
  - [ ] T402.1 Connect chat interface to OpenAI
  - [ ] T402.2 Implement group-scoped RAG queries
  - [ ] T402.3 Wire up loading states
  - [ ] T402.4 Test Q&A functionality
- [ ] T403 Activate Study Guide Generator
  - [ ] T403.1 Connect document selection to backend
  - [ ] T403.2 Implement guide generation logic
  - [ ] T403.3 Wire up save functionality
  - [ ] T403.4 Test study guide creation
- [ ] T404 Activate Practice Questions
  - [ ] T404.1 Connect quiz UI to OpenAI
  - [ ] T404.2 Implement question generation
  - [ ] T404.3 Wire up feedback system
  - [ ] T404.4 Test complete quiz flow

### Phase 5: Polish & Testing (Days 11-12)
- [ ] T501 UI Polish
  - [ ] T501.1 Refine user avatar components
  - [ ] T501.2 Polish loading states and overlays
  - [ ] T501.3 Smooth all transitions
  - [ ] T501.4 Perfect theme switching
  - [ ] T501.5 Finalize empty states
  - [ ] T501.6 Test all UI interactions
- [ ] T502 Error Handling
  - [ ] T502.1 Add network error handlers
  - [ ] T502.2 Implement upload failure recovery
  - [ ] T502.3 Add user-friendly error messages
  - [ ] T502.4 Test error scenarios
- [ ] T503 Performance Optimization
  - [ ] T503.1 Optimize image/video loading
  - [ ] T503.2 Implement message pagination
  - [ ] T503.3 Add caching for documents
  - [ ] T503.4 Test with large data sets
- [ ] T504 End-to-End Testing
  - [ ] T504.1 Test complete user onboarding
  - [ ] T504.2 Verify group workflows
  - [ ] T504.3 Test all message types
  - [ ] T504.4 Verify document management
  - [ ] T504.5 Test AI assistant features
  - [ ] T504.6 Check real-time updates
  - [ ] T504.7 Test on physical iOS device
- [ ] T505 Deployment Preparation
  - [ ] T505.1 Update app metadata
  - [ ] T505.2 Create production build
  - [ ] T505.3 Test production endpoints
  - [ ] T505.4 Prepare demo video script
  - [ ] T505.5 Deploy to Expo/TestFlight