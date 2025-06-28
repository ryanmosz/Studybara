# Studybara Final MVP Detailed Task Guide (v2 - UI First)

## Overview
This guide provides step-by-step instructions for implementing the final Studybara design with a UI-first approach. We'll build all screens and components with placeholder data first, then progressively add functionality to bring the UI to life.

## Key Changes from v1
- **UI-First Development**: Build complete UI structure before implementing backend functionality
- **Progressive Enhancement**: Features come online as they're implemented
- **Better Visualization**: See the full app structure early in development
- **Easier Testing**: UI can be tested independently of backend logic

## Phase 1: Foundation & UI (Days 1-3)

### T101 - Review and Clean Existing Code

#### T101.1 - Remove social/study mode logic from components
**Description**: Clean up all references to dual-mode functionality
**Prerequisites**: Access to existing codebase
**Estimated Time**: 45 minutes

**Steps**:
1. Open `src/contexts/ThemeContext.tsx`:
   - Remove `mode` state and `setMode` function
   - Remove `toggleMode` function
   - Keep only theme switching logic
   - Update `ThemeContextValue` interface

2. Search project for "study" and "social" mode references:
   ```bash
   grep -r "mode.*study\|mode.*social" src/
   ```

3. Update these files to remove mode logic:
   - `src/components/camera/CameraView.tsx` - Remove mode-based styling
   - `src/components/camera/PhotoPreview.tsx` - Remove mode checks
   - Any other components using mode

4. Remove mode-based conditional rendering

**Files Modified**:
- `src/contexts/ThemeContext.tsx`
- Various component files with mode logic

**Definition of Done**: No references to study/social modes remain in code

#### T101.2 - Update ThemeContext for manual toggle only
**Description**: Simplify theme system to manual day/night switching
**Prerequisites**: T101.1 completed
**Estimated Time**: 30 minutes

**Steps**:
1. Update `src/contexts/ThemeContext.tsx`:
   ```typescript
   const [theme, setTheme] = useState<'day' | 'night'>('day');
   
   const toggleTheme = () => {
     setTheme(prev => prev === 'day' ? 'night' : 'day');
   };
   ```

2. Update theme persistence in AsyncStorage

3. Remove any automatic theme switching logic

4. Test theme toggle works manually

**Files Modified**:
- `src/contexts/ThemeContext.tsx`
- `src/hooks/useTheme.ts`

**Definition of Done**: Manual theme toggle between day/night works

#### T101.3 - Remove ModeToggle component references
**Description**: Remove the now-unused ModeToggle component
**Prerequisites**: T101.2 completed
**Estimated Time**: 15 minutes

**Steps**:
1. Delete `src/components/camera/ModeToggle.tsx`

2. Remove imports in:
   - `App.tsx`
   - Any test screens
   - Camera components

3. Remove ModeToggle from UI layouts

4. Verify app still compiles

**Files Modified**:
- `src/components/camera/ModeToggle.tsx` (deleted)
- Files importing ModeToggle

**Definition of Done**: ModeToggle component removed, app compiles

#### T101.4 - Update theme types and interfaces
**Description**: Simplify theme TypeScript definitions
**Prerequisites**: T101.3 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Update `src/constants/themes.ts`:
   - Rename themes to `dayTheme` and `nightTheme`
   - Remove mode-specific properties
   - Keep color definitions

2. Update Theme interface:
   ```typescript
   export interface Theme {
     name: 'day' | 'night';
     colors: ThemeColors;
   }
   ```

3. Update all theme imports

**Files Modified**:
- `src/constants/themes.ts`
- `src/types/index.ts`

**Definition of Done**: Theme types reflect day/night only

#### T101.5 - Test auth flow still works
**Description**: Verify authentication wasn't broken by cleanup
**Prerequisites**: T101.4 completed
**Estimated Time**: 10 minutes

**Steps**:
1. Start the app: `npm start`
2. Test login with demo credentials
3. Test logout
4. Test signup flow
5. Verify navigation to main app works

**Definition of Done**: All auth flows work without errors

### T102 - Update Database Schema

#### T102.1 - Create groups table migration
**Description**: Define schema for groups (including 1-on-1 chats)
**Prerequisites**: Supabase project access
**Estimated Time**: 20 minutes

**Steps**:
1. Create `supabase/migrations/001_groups.sql`:
   ```sql
   CREATE TABLE public.groups (
     id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
     name TEXT,
     description TEXT,
     is_direct_message BOOLEAN DEFAULT FALSE,
     created_by UUID REFERENCES auth.users(id),
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );
   
   -- Index for faster queries
   CREATE INDEX idx_groups_created_by ON groups(created_by);
   ```

2. Add RLS policies:
   ```sql
   ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
   
   -- Users can see groups they're members of
   CREATE POLICY "Users see their groups" ON groups
     FOR SELECT USING (
       EXISTS (
         SELECT 1 FROM group_members
         WHERE group_members.group_id = groups.id
         AND group_members.user_id = auth.uid()
       )
     );
   ```

**Files Created**:
- `supabase/migrations/001_groups.sql`

**Definition of Done**: Groups table SQL ready for migration

#### T102.2 - Create group_members table migration
**Description**: Define membership tracking for groups
**Prerequisites**: T102.1 completed
**Estimated Time**: 15 minutes

**Steps**:
1. Create `supabase/migrations/002_group_members.sql`:
   ```sql
   CREATE TABLE public.group_members (
     id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
     group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
     user_id UUID REFERENCES auth.users(id),
     joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     is_admin BOOLEAN DEFAULT FALSE,
     last_read TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     UNIQUE(group_id, user_id)
   );
   
   -- Indexes for performance
   CREATE INDEX idx_group_members_user_id ON group_members(user_id);
   CREATE INDEX idx_group_members_group_id ON group_members(group_id);
   ```

2. Add RLS policies for member management

**Files Created**:
- `supabase/migrations/002_group_members.sql`

**Definition of Done**: Group members table SQL ready

#### T102.3 - Create unified messages table migration
**Description**: Single table for all message types
**Prerequisites**: T102.2 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Create `supabase/migrations/003_messages.sql`:
   ```sql
   CREATE TABLE public.messages (
     id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
     group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
     sender_id UUID REFERENCES auth.users(id),
     content_type TEXT CHECK (content_type IN ('text', 'photo', 'video', 'document')),
     text_content TEXT,
     media_url TEXT,
     thumbnail_url TEXT,
     document_id UUID REFERENCES documents(id),
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );
   
   -- Index for fast message retrieval
   CREATE INDEX idx_messages_group_created ON messages(group_id, created_at DESC);
   ```

2. Add RLS policies for message access

**Files Created**:
- `supabase/migrations/003_messages.sql`

**Definition of Done**: Messages table SQL ready

#### T102.4 - Create documents table migration
**Description**: Metadata storage for uploaded documents
**Prerequisites**: T102.3 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Create `supabase/migrations/004_documents.sql`:
   ```sql
   CREATE TABLE public.documents (
     id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
     group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
     uploaded_by UUID REFERENCES auth.users(id),
     filename TEXT NOT NULL,
     description TEXT NOT NULL,
     file_url TEXT NOT NULL,
     file_size INTEGER,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );
   
   -- Index for document queries
   CREATE INDEX idx_documents_group_id ON documents(group_id);
   ```

2. Add RLS policies for document access

**Files Created**:
- `supabase/migrations/004_documents.sql`

**Definition of Done**: Documents table SQL ready

#### T102.5 - Run migrations and verify schema
**Description**: Apply all migrations to Supabase
**Prerequisites**: T102.4 completed
**Estimated Time**: 15 minutes

**Steps**:
1. In Supabase dashboard, go to SQL Editor
2. Run each migration file in order:
   - 001_groups.sql
   - 002_group_members.sql
   - 003_messages.sql
   - 004_documents.sql

3. Verify tables exist in Table Editor
4. Check that all foreign keys are properly set
5. Verify RLS policies are enabled

**Definition of Done**: All tables created successfully in Supabase

#### T102.6 - Update TypeScript database types
**Description**: Generate types for new schema
**Prerequisites**: T102.5 completed
**Estimated Time**: 10 minutes

**Steps**:
1. Use Supabase CLI to generate types:
   ```bash
   npx supabase gen types typescript --project-id [your-project-id] > src/types/database.ts
   ```

2. Or manually update `src/types/database.ts` with new table types

3. Create helper types:
   ```typescript
   export type Group = Database['public']['Tables']['groups']['Row'];
   export type Message = Database['public']['Tables']['messages']['Row'];
   export type Document = Database['public']['Tables']['documents']['Row'];
   ```

**Files Modified**:
- `src/types/database.ts`

**Definition of Done**: TypeScript types match database schema

### T103 - Set Up Navigation Structure

#### T103.1 - Install gesture handler dependencies
**Description**: Add swipe navigation dependencies
**Prerequisites**: T102 completed
**Estimated Time**: 10 minutes

**Steps**:
1. Install required packages:
   ```bash
   npm install react-native-gesture-handler@^2.26.0
   npm install react-native-reanimated@^3.18.0
   ```

2. For iOS, update pods:
   ```bash
   cd ios && pod install && cd ..
   ```

3. Clear Metro cache:
   ```bash
   npx expo start -c
   ```

**Files Modified**:
- `package.json`
- `ios/Podfile.lock`

**Definition of Done**: Gesture packages installed without errors

#### T103.2 - Create SwipeNavigator component
**Description**: Build custom swipe navigation between two screens
**Prerequisites**: T103.1 completed
**Estimated Time**: 45 minutes

**Steps**:
1. Create `src/navigation/SwipeNavigator.tsx`:
   ```typescript
   import React from 'react';
   import { View, Dimensions } from 'react-native';
   import Animated, {
     useAnimatedScrollHandler,
     useSharedValue,
   } from 'react-native-reanimated';
   
   interface SwipeNavigatorProps {
     screens: React.ReactNode[];
     initialIndex?: number;
   }
   
   export const SwipeNavigator: React.FC<SwipeNavigatorProps> = ({
     screens,
     initialIndex = 0,
   }) => {
     // Implementation with horizontal scroll view
   };
   ```

2. Implement horizontal scrolling with snap points
3. Add page indicators
4. Handle gesture state

**Files Created**:
- `src/navigation/SwipeNavigator.tsx`

**Definition of Done**: Swipe navigator renders multiple screens

#### T103.3 - Set up 2-screen navigation flow
**Description**: Configure Camera and GroupList screens
**Prerequisites**: T103.2 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Create placeholder screens:
   - `src/screens/main/CameraScreen.tsx`
   - `src/screens/main/GroupListScreen.tsx`

2. Update `App.tsx` to use SwipeNavigator:
   ```typescript
   const MainApp = () => {
     return (
       <SwipeNavigator
         screens={[
           <CameraScreen />,
           <GroupListScreen />
         ]}
         initialIndex={1} // Start on GroupList
       />
     );
   };
   ```

3. Remove old navigation setup

**Files Created**:
- `src/screens/main/CameraScreen.tsx`
- `src/screens/main/GroupListScreen.tsx`

**Files Modified**:
- `App.tsx`

**Definition of Done**: Can swipe between Camera and GroupList

#### T103.4 - Test swipe gestures work smoothly
**Description**: Verify navigation feels native
**Prerequisites**: T103.3 completed
**Estimated Time**: 15 minutes

**Steps**:
1. Start app on iOS simulator
2. Test swiping left/right between screens
3. Verify:
   - Smooth animation at 60fps
   - Snap to screen edges
   - No gesture conflicts
   - Works in both directions

4. Adjust animation timing if needed

**Definition of Done**: Swipe navigation feels smooth and responsive

### T104 - Build Complete UI Structure (NEW)

#### T104.1 - Create all main screens with placeholder content
**Description**: Build the skeleton of all main screens
**Prerequisites**: T103 completed
**Estimated Time**: 60 minutes

**Steps**:
1. Update `src/screens/main/GroupListScreen.tsx` with full UI:
   - Header with title "Groups"
   - Create group button (floating action button)
   - Placeholder list of groups
   - "All Groups" section at bottom

2. Create `src/screens/main/GroupDetailScreen.tsx`:
   - Header with back button and group name
   - 3-tab layout (Messages, Documents, Assistant)
   - Placeholder content for each tab
   - Respond button (floating)

3. Update `src/screens/main/CameraScreen.tsx`:
   - Camera preview area (can use static image for now)
   - Capture button
   - Slider menu button
   - Flash/flip controls

**Note**: At this stage, none of the buttons need to work - focus on layout and visual design

**Files Created/Modified**:
- `src/screens/main/GroupListScreen.tsx`
- `src/screens/main/GroupDetailScreen.tsx`
- `src/screens/main/CameraScreen.tsx`

**Definition of Done**: All main screens render with complete UI structure

#### T104.2 - Build GroupListScreen UI with mock data
**Description**: Complete the group list interface with realistic mock data
**Prerequisites**: T104.1 completed
**Estimated Time**: 45 minutes

**Steps**:
1. Create mock data structure:
   ```typescript
   const mockGroups = [
     { id: '1', name: 'CS 101 Study Group', hasUnread: true },
     { id: '2', name: 'John Doe', hasUnread: false, isDirect: true },
     // etc.
   ];
   ```

2. Create `src/components/groups/GroupListItem.tsx`:
   - Group name display
   - Blue dot for unread indicator
   - User count (for multi-person groups)
   - Tap handler (navigation placeholder)

3. Create `src/components/groups/AllGroupsSection.tsx`:
   - Collapsible section header
   - List of joinable groups
   - Join buttons (non-functional)

4. Style everything with theme colors

**Files Created**:
- `src/components/groups/GroupListItem.tsx`
- `src/components/groups/AllGroupsSection.tsx`

**Definition of Done**: Group list looks complete with mock data

#### T104.3 - Create GroupDetailScreen with 3-tab layout
**Description**: Build the complete group detail interface
**Prerequisites**: T104.2 completed
**Estimated Time**: 60 minutes

**Steps**:
1. Create `src/components/ui/TabBar.tsx`:
   - 3 tabs: Messages, Documents, Assistant
   - Active tab indicator
   - Smooth tab switching animation

2. Implement tab content containers:
   - Each tab should have proper padding
   - Scroll views where appropriate
   - Placeholder content

3. Add floating "Respond" button:
   - Camera icon
   - Positioned bottom-right
   - Proper shadow/elevation

**Note**: Tab switching should work visually, but content can be static

**Files Created**:
- `src/components/ui/TabBar.tsx`

**Files Modified**:
- `src/screens/main/GroupDetailScreen.tsx`

**Definition of Done**: Group detail screen has working tab layout

#### T104.4 - Design Messages tab interface
**Description**: Create the messages display interface
**Prerequisites**: T104.3 completed
**Estimated Time**: 45 minutes

**Steps**:
1. Create `src/components/messages/MessageList.tsx`:
   - Use FlatList with inverted prop
   - Mock message data with various types

2. Create `src/components/messages/MessageItem.tsx`:
   - Sender name and timestamp
   - Different layouts for text/photo/video/document
   - Proper spacing and alignment

3. Create specialized message components:
   - `PhotoMessage.tsx` - Thumbnail display
   - `VideoMessage.tsx` - Thumbnail with play icon
   - `DocumentMessage.tsx` - File icon and name

**Note**: Messages don't need to be interactive yet

**Files Created**:
- `src/components/messages/MessageList.tsx`
- `src/components/messages/MessageItem.tsx`
- `src/components/messages/PhotoMessage.tsx`
- `src/components/messages/VideoMessage.tsx`
- `src/components/messages/DocumentMessage.tsx`

**Definition of Done**: Messages tab displays all message types correctly

#### T104.5 - Design Documents tab interface
**Description**: Create the document management interface
**Prerequisites**: T104.4 completed
**Estimated Time**: 40 minutes

**Steps**:
1. Create `src/components/documents/DocumentUpload.tsx`:
   - "Attach document" button
   - Description input field
   - Selected file display
   - Upload button (disabled until file selected)

2. Create `src/components/documents/DocumentsList.tsx`:
   - Chronological list of documents
   - Show: filename, uploader, timestamp, description

3. Create `src/components/documents/DocumentItem.tsx`:
   - Document icon
   - Metadata display
   - Download button (non-functional)

**Note**: File picker doesn't need to work yet

**Files Created**:
- `src/components/documents/DocumentUpload.tsx`
- `src/components/documents/DocumentsList.tsx`
- `src/components/documents/DocumentItem.tsx`

**Definition of Done**: Documents tab has complete UI

#### T104.6 - Design Assistant tab interface
**Description**: Create the AI assistant interface
**Prerequisites**: T104.5 completed
**Estimated Time**: 50 minutes

**Steps**:
1. Create `src/components/assistant/AssistantTab.tsx`:
   - Chat interface area
   - Quick action buttons (Study Guide, Practice Questions)

2. Create chat components:
   - `ChatMessages.tsx` - Message bubbles
   - `ChatInput.tsx` - Input field with send button

3. Create `src/components/assistant/StudyGuideModal.tsx`:
   - Document selection list
   - Generate button
   - Loading state placeholder

4. Create `src/components/assistant/QuizInterface.tsx`:
   - Question display area
   - Answer options
   - Feedback display
   - Next/Stop buttons

**Note**: Focus on layout and visual design

**Files Created**:
- `src/components/assistant/AssistantTab.tsx`
- `src/components/assistant/ChatMessages.tsx`
- `src/components/assistant/ChatInput.tsx`
- `src/components/assistant/StudyGuideModal.tsx`
- `src/components/assistant/QuizInterface.tsx`

**Definition of Done**: Assistant tab has complete UI structure

#### T104.7 - Build CameraScreen UI with controls
**Description**: Complete camera interface design
**Prerequisites**: T104.6 completed
**Estimated Time**: 45 minutes

**Steps**:
1. Update `src/screens/main/CameraScreen.tsx`:
   - Camera preview area (use placeholder)
   - Capture button (large, centered bottom)
   - Flash toggle (top-left)
   - Camera flip button (top-right)

2. Create `src/components/camera/GroupSliderMenu.tsx`:
   - Slides up from bottom
   - Group selection checkboxes
   - Theme toggle at bottom
   - Semi-transparent background

3. Create `src/components/camera/CapturePreview.tsx`:
   - Shows captured photo/video
   - Caption input field
   - Send/Retake buttons

**Note**: Camera functionality will be connected later

**Files Created**:
- `src/components/camera/GroupSliderMenu.tsx`
- `src/components/camera/CapturePreview.tsx`

**Definition of Done**: Camera screen has all UI elements

#### T104.8 - Create all modals and overlays
**Description**: Build remaining modal interfaces
**Prerequisites**: T104.7 completed
**Estimated Time**: 40 minutes

**Steps**:
1. Create `src/components/groups/CreateGroupModal.tsx`:
   - User selection list
   - Name input (optional)
   - Description input (optional)
   - Create button

2. Create `src/components/documents/DocumentViewer.tsx`:
   - Full-screen document display
   - Close button
   - Document content area

3. Create `src/components/ui/LoadingOverlay.tsx`:
   - Semi-transparent background
   - Spinner with text

**Files Created**:
- `src/components/groups/CreateGroupModal.tsx`
- `src/components/documents/DocumentViewer.tsx`
- `src/components/ui/LoadingOverlay.tsx`

**Definition of Done**: All modals render correctly

#### T104.9 - Add empty states and loading placeholders
**Description**: Create UI for empty/loading states
**Prerequisites**: T104.8 completed
**Estimated Time**: 30 minutes

**Steps**:
1. Create `src/components/ui/EmptyState.tsx`:
   - Icon or illustration
   - Description text
   - Action button (optional)

2. Add empty states for:
   - No groups joined
   - No messages in group
   - No documents uploaded
   - No practice questions available

3. Add skeleton loaders for:
   - Group list loading
   - Message loading
   - Document loading

**Files Created**:
- `src/components/ui/EmptyState.tsx`

**Definition of Done**: All empty/loading states implemented

#### T104.10 - Test complete UI navigation flow
**Description**: Verify all UI elements are accessible
**Prerequisites**: T104.9 completed
**Estimated Time**: 30 minutes

**Steps**:
1. Start from login screen
2. Navigate through entire app:
   - Login → Group List
   - Tap group → Group Details
   - Switch between all tabs
   - Open all modals
   - Navigate to camera
   - Test slider menu

3. Verify:
   - All screens render
   - No missing UI elements
   - Theme switching works visually
   - Navigation feels logical

4. Create list of any missing UI elements

**Definition of Done**: Complete UI is navigable with placeholder data

## Phase 2: Core Features (Days 4-5)

### T201 - Implement Group Management Backend

#### T201.1 - Implement useGroups hook with Supabase
**Description**: Create hook to manage group data
**Prerequisites**: Phase 1 completed
**Estimated Time**: 40 minutes

**Steps**:
1. Create `src/hooks/useGroups.ts`:
   ```typescript
   export const useGroups = () => {
     const [groups, setGroups] = useState<Group[]>([]);
     const [loading, setLoading] = useState(true);
     
     useEffect(() => {
       fetchUserGroups();
       subscribeToChanges();
     }, []);
     
     // Implement functions
   };
   ```

2. Implement core functions:
   - `fetchUserGroups()` - Get groups from Supabase
   - `createGroup()` - Create new group
   - `joinGroup()` - Join existing group
   - `leaveGroup()` - Leave a group

3. Set up real-time subscription

**Files Created**:
- `src/hooks/useGroups.ts`

**Definition of Done**: Hook fetches real group data

#### T201.2 - Connect group creation modal to backend
**Description**: Make group creation functional
**Prerequisites**: T201.1 completed
**Estimated Time**: 30 minutes

**Steps**:
1. In `CreateGroupModal.tsx`, connect to useGroups:
   ```typescript
   const { createGroup } = useGroups();
   
   const handleCreate = async () => {
     await createGroup(selectedUsers, groupName, description);
     onClose();
   };
   ```

2. Add loading states during creation
3. Handle errors with user-friendly messages
4. Refresh group list after creation

**Files Modified**:
- `src/components/groups/CreateGroupModal.tsx`

**Definition of Done**: Can create groups that appear in list

#### T201.3 - Wire up group joining functionality
**Description**: Make join group buttons work
**Prerequisites**: T201.2 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Connect AllGroupsSection to useGroups:
   ```typescript
   const { joinGroup, userGroups } = useGroups();
   ```

2. Filter out already-joined groups
3. Add loading state to join buttons
4. Update UI immediately after joining

**Files Modified**:
- `src/components/groups/AllGroupsSection.tsx`

**Definition of Done**: Can join groups from All Groups section

#### T201.4 - Implement leave group feature
**Description**: Allow users to leave groups
**Prerequisites**: T201.3 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Add leave option to group details
2. Show confirmation dialog
3. Call leaveGroup from useGroups
4. Navigate back to group list after leaving

**Note**: Decide where to place leave button in UI

**Files Modified**:
- `src/screens/main/GroupDetailScreen.tsx`

**Definition of Done**: Users can leave groups

#### T201.5 - Add real-time group updates
**Description**: Live updates when groups change
**Prerequisites**: T201.4 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Set up Supabase subscription in useGroups:
   ```typescript
   const subscription = supabase
     .channel('groups')
     .on('postgres_changes', {
       event: '*',
       schema: 'public',
       table: 'groups'
     }, handleGroupChange)
     .subscribe();
   ```

2. Update local state when changes occur
3. Handle new groups, updates, and deletions

**Files Modified**:
- `src/hooks/useGroups.ts`

**Definition of Done**: Group list updates in real-time

#### T201.6 - Connect blue dot unread indicators
**Description**: Show unread message indicators
**Prerequisites**: T201.5 completed
**Estimated Time**: 30 minutes

**Steps**:
1. Update group fetch to include last message time
2. Compare with user's last_read from group_members
3. Pass hasUnread prop to GroupListItem
4. Update last_read when opening group

**Files Modified**:
- `src/hooks/useGroups.ts`
- `src/components/groups/GroupListItem.tsx`

**Definition of Done**: Blue dots appear for unread messages

#### T201.7 - Test group operations with real data
**Description**: Verify all group features work
**Prerequisites**: T201.6 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Create multiple test users
2. Test creating groups of various sizes
3. Test joining/leaving groups
4. Verify real-time updates work
5. Check unread indicators update correctly

**Definition of Done**: All group features work with real data

### T202 - Wire Up Messaging System

#### T202.1 - Create messages service with Supabase
**Description**: Service layer for message operations
**Prerequisites**: T201 completed
**Estimated Time**: 35 minutes

**Steps**:
1. Create `src/services/messages.ts`:
   ```typescript
   export const sendMessage = async (
     groupId: string,
     content: MessageContent
   ) => {
     const { data, error } = await supabase
       .from('messages')
       .insert({
         group_id: groupId,
         sender_id: currentUser.id,
         content_type: content.type,
         text_content: content.text,
         media_url: content.mediaUrl,
       });
   };
   ```

2. Add functions for different message types
3. Include error handling

**Files Created**:
- `src/services/messages.ts`

**Definition of Done**: Message service can send messages

#### T202.2 - Connect MessageList to real data
**Description**: Display actual messages from database
**Prerequisites**: T202.1 completed
**Estimated Time**: 40 minutes

**Steps**:
1. Create `src/hooks/useMessages.ts`:
   ```typescript
   export const useMessages = (groupId: string) => {
     const [messages, setMessages] = useState<Message[]>([]);
     
     useEffect(() => {
       fetchMessages(groupId);
     }, [groupId]);
   };
   ```

2. Replace mock data in MessageList
3. Fetch sender information for display
4. Handle loading and error states

**Files Created**:
- `src/hooks/useMessages.ts`

**Files Modified**:
- `src/components/messages/MessageList.tsx`

**Definition of Done**: Real messages display in groups

#### T202.3 - Add real-time subscription setup
**Description**: Live message updates
**Prerequisites**: T202.2 completed
**Estimated Time**: 30 minutes

**Steps**:
1. Add subscription in useMessages:
   ```typescript
   const subscription = supabase
     .channel(`messages:${groupId}`)
     .on('postgres_changes', {
       event: 'INSERT',
       schema: 'public',
       table: 'messages',
       filter: `group_id=eq.${groupId}`
     }, handleNewMessage)
     .subscribe();
   ```

2. Update message list when new messages arrive
3. Handle connection/disconnection

**Files Modified**:
- `src/hooks/useMessages.ts`

**Definition of Done**: New messages appear instantly

#### T202.4 - Implement message sending from camera
**Description**: Connect camera to messaging
**Prerequisites**: T202.3 completed
**Estimated Time**: 35 minutes

**Steps**:
1. Update CameraScreen to handle capture
2. Connect to message service
3. Upload media to Supabase storage
4. Send message with media URL
5. Navigate back after sending

**Note**: Will need to implement actual camera capture

**Files Modified**:
- `src/screens/main/CameraScreen.tsx`

**Definition of Done**: Can send photos/videos to groups

#### T202.5 - Add message type handling
**Description**: Properly display all message types
**Prerequisites**: T202.4 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Update message renderers to use real URLs
2. Implement image loading with cache
3. Add video player for video messages
4. Link document messages to documents

**Files Modified**:
- Message component files

**Definition of Done**: All message types display correctly

#### T202.6 - Test real-time message updates
**Description**: Verify messaging works properly
**Prerequisites**: T202.5 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Open same group on multiple devices/windows
2. Send various message types
3. Verify instant delivery
4. Test with poor network conditions
5. Check message ordering

**Definition of Done**: Messaging works reliably

### T203 - Activate Navigation Features

#### T203.1 - Connect group list to group details navigation
**Description**: Make group taps open details
**Prerequisites**: T202 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Add navigation to GroupListItem tap
2. Pass groupId as navigation param
3. Update GroupDetailScreen to receive param
4. Fetch group data in detail screen

**Note**: May need to adjust navigation structure

**Files Modified**:
- `src/components/groups/GroupListItem.tsx`
- `src/screens/main/GroupDetailScreen.tsx`

**Definition of Done**: Tapping groups opens detail view

#### T203.2 - Wire up "Respond" button to camera
**Description**: Quick camera access from groups
**Prerequisites**: T203.1 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Add navigation to camera on Respond tap
2. Pass groupId as param
3. Pre-select group in camera

**Files Modified**:
- `src/screens/main/GroupDetailScreen.tsx`

**Definition of Done**: Respond button opens camera

#### T203.3 - Implement group context passing
**Description**: Maintain group context through flows
**Prerequisites**: T203.2 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Pass group context to camera
2. Show selected group in UI
3. Use context when sending messages
4. Return to group after sending

**Files Modified**:
- Various navigation files

**Definition of Done**: Group context maintained correctly

#### T203.4 - Test complete navigation flow
**Description**: Verify all navigation works
**Prerequisites**: T203.3 completed
**Estimated Time**: 15 minutes

**Steps**:
1. Test all navigation paths
2. Verify back navigation works
3. Check context is maintained
4. Test edge cases

**Definition of Done**: Navigation works smoothly

## Phase 3: Content Sharing (Days 6-7)

### T301 - Activate Camera Functionality

#### T301.1 - Connect camera capture to existing UI
**Description**: Make camera actually work
**Prerequisites**: Phase 2 completed
**Estimated Time**: 40 minutes

**Steps**:
1. Replace placeholder with real CameraView
2. Implement capture functionality
3. Handle permissions properly
4. Show captured media in preview

**Files Modified**:
- `src/screens/main/CameraScreen.tsx`

**Definition of Done**: Can capture photos/videos

#### T301.2 - Wire up group selection in slider menu
**Description**: Make group selection functional
**Prerequisites**: T301.1 completed
**Estimated Time**: 30 minutes

**Steps**:
1. Connect slider menu to useGroups
2. Show user's groups with checkboxes
3. Handle selection state
4. Show selected count

**Files Modified**:
- `src/components/camera/GroupSliderMenu.tsx`

**Definition of Done**: Can select groups for sending

#### T301.3 - Implement caption functionality
**Description**: Add text to photos/videos
**Prerequisites**: T301.2 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Show caption input after capture
2. Make caption optional
3. Pass caption with message

**Files Modified**:
- `src/components/camera/CapturePreview.tsx`

**Definition of Done**: Can add captions to media

#### T301.4 - Connect send button to message service
**Description**: Actually send captured content
**Prerequisites**: T301.3 completed
**Estimated Time**: 30 minutes

**Steps**:
1. Upload media to storage
2. Send to selected groups
3. Show progress indicator
4. Handle errors
5. Navigate back on success

**Files Modified**:
- `src/screens/main/CameraScreen.tsx`

**Definition of Done**: Media sends to groups

#### T301.5 - Add theme toggle functionality
**Description**: Theme switching from camera
**Prerequisites**: T301.4 completed
**Estimated Time**: 15 minutes

**Steps**:
1. Connect theme toggle to context
2. Update UI immediately
3. Persist preference

**Files Modified**:
- `src/components/camera/GroupSliderMenu.tsx`

**Definition of Done**: Theme toggle works

#### T301.6 - Test photo/video capture and sending
**Description**: Verify camera flow works
**Prerequisites**: T301.5 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Test photo capture and sending
2. Test video capture and sending
3. Test multi-group sending
4. Verify media appears in messages

**Definition of Done**: Complete camera flow works

### T302 - Activate Documents Feature

#### T302.1 - Implement document upload service
**Description**: Backend for document handling
**Prerequisites**: T301 completed
**Estimated Time**: 35 minutes

**Steps**:
1. Create `src/services/documents.ts`
2. Implement upload to storage
3. Create document records
4. Auto-generate message

**Files Created**:
- `src/services/documents.ts`

**Definition of Done**: Document service ready

#### T302.2 - Connect upload UI to backend
**Description**: Make upload functional
**Prerequisites**: T302.1 completed
**Estimated Time**: 30 minutes

**Steps**:
1. Install expo-document-picker
2. Connect to document service
3. Validate .txt files only
4. Show upload progress

**Files Modified**:
- `src/components/documents/DocumentUpload.tsx`

**Definition of Done**: Can upload documents

#### T302.3 - Wire up document list display
**Description**: Show real documents
**Prerequisites**: T302.2 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Create useDocuments hook
2. Fetch group documents
3. Replace mock data
4. Add real-time updates

**Files Created**:
- `src/hooks/useDocuments.ts`

**Definition of Done**: Documents display in list

#### T302.4 - Implement auto-message generation
**Description**: Notify group of uploads
**Prerequisites**: T302.3 completed
**Estimated Time**: 20 minutes

**Steps**:
1. After upload, send message
2. Format: "User uploaded 📄 filename"
3. Link to document

**Files Modified**:
- `src/services/documents.ts`

**Definition of Done**: Upload notifications appear

#### T302.5 - Add document viewer functionality
**Description**: View document contents
**Prerequisites**: T302.4 completed
**Estimated Time**: 30 minutes

**Steps**:
1. Download document content
2. Display in viewer
3. Add close functionality

**Files Modified**:
- `src/components/documents/DocumentViewer.tsx`

**Definition of Done**: Can view documents

#### T302.6 - Test document management flow
**Description**: Verify documents work
**Prerequisites**: T302.5 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Upload various .txt files
2. Verify in documents tab
3. Check message notifications
4. Test viewing

**Definition of Done**: Document flow works

### T303 - Complete Response Flow

#### T303.1 - Finalize respond button behavior
**Description**: Polish quick response
**Prerequisites**: T302 completed
**Estimated Time**: 15 minutes

**Steps**:
1. Ensure smooth navigation
2. Verify group pre-selection
3. Test return navigation

**Definition of Done**: Respond flow is smooth

#### T303.2 - Implement group pre-selection
**Description**: Show selected group in camera
**Prerequisites**: T303.1 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Highlight pre-selected group
2. Allow deselection if desired
3. Show in UI clearly

**Files Modified**:
- `src/components/camera/GroupSliderMenu.tsx`

**Definition of Done**: Pre-selection visible

#### T303.3 - Test quick response workflow
**Description**: Verify flow works well
**Prerequisites**: T303.2 completed
**Estimated Time**: 15 minutes

**Steps**:
1. Test from different groups
2. Verify selection maintained
3. Test edge cases

**Definition of Done**: Quick response works perfectly

## Phase 4: AI Assistant (Days 8-10)

### T401 - Set Up OpenAI Integration

#### T401.1 - Add OpenAI API key to environment
**Description**: Configure OpenAI access
**Prerequisites**: Phase 3 completed
**Estimated Time**: 10 minutes

**Steps**:
1. Get API key from OpenAI
2. Add to .env.local
3. Update .env.example
4. Verify loading

**Files Modified**:
- `.env.local`

**Definition of Done**: API key configured

#### T401.2 - Create OpenAI service wrapper
**Description**: Service for AI operations
**Prerequisites**: T401.1 completed
**Estimated Time**: 30 minutes

**Steps**:
1. Install OpenAI SDK
2. Create service wrapper
3. Add error handling
4. Test connection

**Files Created**:
- `src/services/openai.ts`

**Definition of Done**: OpenAI service ready

#### T401.3 - Implement document vectorization
**Description**: Prepare docs for RAG
**Prerequisites**: T401.2 completed
**Estimated Time**: 40 minutes

**Steps**:
1. Create embeddings on upload
2. Store with documents
3. Test embedding generation

**Note**: May need vector storage solution

**Files Modified**:
- `src/services/documents.ts`

**Definition of Done**: Documents get vectorized

#### T401.4 - Set up RAG retrieval logic
**Description**: Find relevant documents
**Prerequisites**: T401.3 completed
**Estimated Time**: 45 minutes

**Steps**:
1. Implement similarity search
2. Return relevant chunks
3. Test retrieval accuracy

**Files Modified**:
- `src/services/openai.ts`

**Definition of Done**: Can retrieve relevant docs

#### T401.5 - Test basic API connectivity
**Description**: Verify integration works
**Prerequisites**: T401.4 completed
**Estimated Time**: 15 minutes

**Steps**:
1. Make test API calls
2. Verify responses
3. Check rate limits

**Definition of Done**: OpenAI responds correctly

### T402 - Activate Assistant Tab

#### T402.1 - Connect chat interface to OpenAI
**Description**: Make chat functional
**Prerequisites**: T401 completed
**Estimated Time**: 40 minutes

**Steps**:
1. Wire up chat input
2. Send to OpenAI
3. Display responses
4. Handle streaming

**Files Modified**:
- `src/components/assistant/AssistantTab.tsx`

**Definition of Done**: Chat works with AI

#### T402.2 - Implement group-scoped RAG queries
**Description**: Use group documents for context
**Prerequisites**: T402.1 completed
**Estimated Time**: 45 minutes

**Steps**:
1. Get group documents
2. Find relevant context
3. Include in prompts
4. Test accuracy

**Files Modified**:
- `src/components/assistant/AssistantTab.tsx`

**Definition of Done**: Answers use group context

#### T402.3 - Wire up loading states
**Description**: Show progress indicators
**Prerequisites**: T402.2 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Add loading indicators
2. Disable input during generation
3. Show typing indicator

**Files Modified**:
- Assistant components

**Definition of Done**: Loading states work

#### T402.4 - Test Q&A functionality
**Description**: Verify assistant works
**Prerequisites**: T402.3 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Upload test documents
2. Ask questions
3. Verify answers use context
4. Test edge cases

**Definition of Done**: Q&A works reliably

### T403 - Activate Study Guide Generator

#### T403.1 - Connect document selection to backend
**Description**: Make selection functional
**Prerequisites**: T402 completed
**Estimated Time**: 30 minutes

**Steps**:
1. Wire up document checkboxes
2. Handle select all
3. Exclude old guides

**Files Modified**:
- `src/components/assistant/StudyGuideModal.tsx`

**Definition of Done**: Can select documents

#### T403.2 - Implement guide generation logic
**Description**: Generate actual study guides
**Prerequisites**: T403.1 completed
**Estimated Time**: 45 minutes

**Steps**:
1. Get selected documents
2. Create prompt
3. Generate with OpenAI
4. Format output

**Definition of Done**: Generates study guides

#### T403.3 - Wire up save functionality
**Description**: Save guides as documents
**Prerequisites**: T403.2 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Save generated guide
2. Add to documents
3. Show success message

**Definition of Done**: Guides save to group

#### T403.4 - Test study guide creation
**Description**: Verify feature works
**Prerequisites**: T403.3 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Select various documents
2. Generate guides
3. Verify quality
4. Check saved correctly

**Definition of Done**: Study guides work well

### T404 - Activate Practice Questions

#### T404.1 - Connect quiz UI to OpenAI
**Description**: Make quiz functional
**Prerequisites**: T403 completed
**Estimated Time**: 35 minutes

**Steps**:
1. Wire up start quiz
2. Generate questions
3. Display in UI

**Files Modified**:
- `src/components/assistant/QuizInterface.tsx`

**Definition of Done**: Quiz questions appear

#### T404.2 - Implement question generation
**Description**: Create varied questions
**Prerequisites**: T404.1 completed
**Estimated Time**: 40 minutes

**Steps**:
1. Generate different types
2. Include correct answers
3. Add explanations

**Definition of Done**: Questions generate correctly

#### T404.3 - Wire up feedback system
**Description**: Show answer feedback
**Prerequisites**: T404.2 completed
**Estimated Time**: 30 minutes

**Steps**:
1. Check answers
2. Show correct/incorrect
3. Display explanations
4. Handle continue/stop

**Definition of Done**: Feedback works properly

#### T404.4 - Test complete quiz flow
**Description**: Verify quiz works
**Prerequisites**: T404.3 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Start quiz
2. Answer questions
3. Get feedback
4. Test all question types

**Definition of Done**: Quiz fully functional

## Phase 5: Polish & Testing (Days 11-12)

### T501 - UI Polish

#### T501.1 - Refine user avatar components
**Description**: Polish avatar display
**Prerequisites**: Phase 4 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Ensure consistent sizing
2. Add proper colors
3. Handle long names
4. Test throughout app

**Files Modified**:
- Avatar components

**Definition of Done**: Avatars look polished

#### T501.2 - Polish loading states and overlays
**Description**: Improve loading UX
**Prerequisites**: T501.1 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Ensure consistent style
2. Add animations
3. Test all loading states

**Definition of Done**: Loading states polished

#### T501.3 - Smooth all transitions
**Description**: Polish animations
**Prerequisites**: T501.2 completed
**Estimated Time**: 30 minutes

**Steps**:
1. Review all transitions
2. Adjust timing
3. Add missing animations
4. Test performance

**Definition of Done**: Animations feel smooth

#### T501.4 - Perfect theme switching
**Description**: Polish theme feature
**Prerequisites**: T501.3 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Ensure instant switching
2. No flashing
3. Persist correctly

**Definition of Done**: Theme switching perfect

#### T501.5 - Finalize empty states
**Description**: Polish empty UIs
**Prerequisites**: T501.4 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Review all empty states
2. Ensure helpful
3. Add illustrations if needed

**Definition of Done**: Empty states guide users

#### T501.6 - Test all UI interactions
**Description**: Final UI testing
**Prerequisites**: T501.5 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Test every interaction
2. Verify consistency
3. Check accessibility

**Definition of Done**: UI fully polished

### T502 - Error Handling

#### T502.1 - Add network error handlers
**Description**: Handle offline gracefully
**Prerequisites**: T501 completed
**Estimated Time**: 30 minutes

**Steps**:
1. Detect network state
2. Show offline banner
3. Queue actions
4. Retry when online

**Definition of Done**: Offline handled well

#### T502.2 - Implement upload failure recovery
**Description**: Handle failed uploads
**Prerequisites**: T502.1 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Detect failures
2. Allow retry
3. Preserve content
4. Clear on success

**Definition of Done**: Uploads recoverable

#### T502.3 - Add user-friendly error messages
**Description**: Better error communication
**Prerequisites**: T502.2 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Replace technical errors
2. Suggest solutions
3. Consistent style

**Definition of Done**: Errors help users

#### T502.4 - Test error scenarios
**Description**: Verify error handling
**Prerequisites**: T502.3 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Test offline mode
2. Test failures
3. Verify recovery
4. Check messages

**Definition of Done**: Errors handled gracefully

### T503 - Performance Optimization

#### T503.1 - Optimize image/video loading
**Description**: Improve media performance
**Prerequisites**: T502 completed
**Estimated Time**: 35 minutes

**Steps**:
1. Add caching
2. Use thumbnails
3. Lazy load
4. Test with many images

**Definition of Done**: Media loads fast

#### T503.2 - Implement message pagination
**Description**: Handle large lists
**Prerequisites**: T503.1 completed
**Estimated Time**: 30 minutes

**Steps**:
1. Load in batches
2. Infinite scroll
3. Maintain position

**Definition of Done**: Large lists perform well

#### T503.3 - Add caching for documents
**Description**: Cache document content
**Prerequisites**: T503.2 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Cache downloads
2. Check before fetching
3. Manage cache size

**Definition of Done**: Documents cache properly

#### T503.4 - Test with large data sets
**Description**: Verify performance
**Prerequisites**: T503.3 completed
**Estimated Time**: 30 minutes

**Steps**:
1. Create large test data
2. Test all features
3. Monitor performance
4. Fix any issues

**Definition of Done**: App performs at scale

### T504 - End-to-End Testing

#### T504.1 - Test complete user onboarding
**Description**: New user experience
**Prerequisites**: T503 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Sign up new user
2. Complete onboarding
3. Create first group
4. Verify smooth flow

**Definition of Done**: Onboarding works perfectly

#### T504.2 - Verify group workflows
**Description**: Test group features
**Prerequisites**: T504.1 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Test all group types
2. Test all operations
3. Verify real-time updates

**Definition of Done**: Groups work completely

#### T504.3 - Test all message types
**Description**: Verify messaging
**Prerequisites**: T504.2 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Send all types
2. Verify display
3. Test real-time

**Definition of Done**: Messaging perfect

#### T504.4 - Verify document management
**Description**: Test documents
**Prerequisites**: T504.3 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Upload documents
2. View documents
3. Check notifications

**Definition of Done**: Documents work fully

#### T504.5 - Test AI assistant features
**Description**: Verify AI works
**Prerequisites**: T504.4 completed
**Estimated Time**: 30 minutes

**Steps**:
1. Test Q&A
2. Generate guides
3. Take quizzes
4. Verify quality

**Definition of Done**: AI features work well

#### T504.6 - Check real-time updates
**Description**: Verify live features
**Prerequisites**: T504.5 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Test with multiple users
2. Verify instant updates
3. Test reliability

**Definition of Done**: Real-time works perfectly

#### T504.7 - Test on physical iOS device
**Description**: Real device testing
**Prerequisites**: T504.6 completed
**Estimated Time**: 30 minutes

**Steps**:
1. Build for device
2. Test all features
3. Check performance
4. Verify gestures

**Definition of Done**: Works on real device

### T505 - Deployment Preparation

#### T505.1 - Update app metadata
**Description**: Prepare for release
**Prerequisites**: T504 completed
**Estimated Time**: 15 minutes

**Steps**:
1. Update app.json
2. Add icons
3. Create splash screen

**Definition of Done**: Metadata complete

#### T505.2 - Create production build
**Description**: Build release version
**Prerequisites**: T505.1 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Clear caches
2. Build production
3. Test build

**Definition of Done**: Production build ready

#### T505.3 - Test production endpoints
**Description**: Verify production APIs
**Prerequisites**: T505.2 completed
**Estimated Time**: 15 minutes

**Steps**:
1. Point to production
2. Test all APIs
3. Verify connections

**Definition of Done**: Production APIs work

#### T505.4 - Prepare demo video script
**Description**: Plan demo
**Prerequisites**: T505.3 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Write script
2. Prepare test data
3. Practice flow

**Definition of Done**: Demo script ready

#### T505.5 - Deploy to Expo/TestFlight
**Description**: Release app
**Prerequisites**: T505.4 completed
**Estimated Time**: 30 minutes

**Steps**:
1. Publish to Expo
2. Or submit to TestFlight
3. Get link
4. Test installation

**Definition of Done**: App deployed

## Testing Notes

### Manual Testing Checklist
- [ ] New user can sign up
- [ ] Existing user can log in
- [ ] UI displays correctly before features work
- [ ] Groups create successfully
- [ ] Messages send in real-time
- [ ] Documents upload and display
- [ ] AI assistant responds accurately
- [ ] Theme switching works
- [ ] Navigation is smooth
- [ ] Error states handled
- [ ] Performance acceptable

### UI-First Benefits
- See complete app structure early
- Test navigation flow before backend
- Identify UI issues early
- Better progress visibility
- Easier to demo incomplete features

### Performance Targets
- App launch: < 3 seconds
- Screen transitions: < 200ms
- Message send: < 1 second
- Document upload: < 5 seconds
- AI response: < 3 seconds

## Important Notes

1. **UI-First Approach**: Build all UI with placeholders, then add functionality
2. **Progressive Enhancement**: Features come online as implemented
3. **Planning Placeholders**: Some task details marked as needing planning
4. **No Ephemeral Content**: All messages are permanent
5. **Groups for Everything**: Even 1-on-1 chats use group model
6. **Real-time Critical**: Use Supabase subscriptions throughout
7. **Theme Manual**: User controls theme, not automatic