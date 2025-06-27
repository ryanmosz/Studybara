# Studybara MVP Detailed Task Guide

## T101 - Configure Development Environment

### T101.1 - Configure Cursor documentation sources
**Description**: Add versioned documentation to Cursor to prevent outdated API usage
**Prerequisites**: Cursor IDE installed
**Estimated Time**: 5 minutes

**Steps**:
1. Open Cursor and press `Cmd + ,` to open settings
2. Navigate to "Features" → "Docs"
3. Click "Add new doc" and add these sources:
   - URL: `https://docs.expo.dev/versions/v53.0.0/`
   - Name: "Expo SDK 53"
   - Enable for project: ✅
4. Add React Native docs:
   - URL: `https://reactnative.dev/docs/0.79/getting-started`
   - Name: "React Native 0.79.4"
   - Enable for project: ✅
5. Add Supabase docs:
   - URL: `https://supabase.com/docs/reference/javascript/introduction`
   - Name: "Supabase JS v2"
   - Enable for project: ✅
6. Add Gluestack UI docs:
   - URL: `https://gluestack.io/ui/docs/overview/introduction`
   - Name: "Gluestack UI"
   - Enable for project: ✅

**Files Created/Modified**: None
**Definition of Done**: All four documentation sources appear in Cursor docs list and are enabled

### T101.2 - Test Cursor docs configuration
**Description**: Verify that Cursor can access the configured documentation
**Prerequisites**: T101.1 completed
**Estimated Time**: 2 minutes

**Steps**:
1. In Cursor, open a new chat
2. Ask: "Show me the current Expo Camera video recording API for SDK 53"
3. Verify the response references SDK 53 syntax, not older versions
4. If outdated syntax appears, restart Cursor and repeat test

**Definition of Done**: Cursor provides current API syntax when asked about documented libraries

## T102 - Set Up Backend Infrastructure

### T102.1 - Create Supabase project
**Description**: Set up the backend database and services
**Prerequisites**: Supabase account created
**Estimated Time**: 10 minutes

**Steps**:
1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Organization: Select your organization
4. Name: "Studybara"
5. Database Password: Generate and save strong password
6. Region: Choose closest to your location
7. Pricing Plan: Free tier
8. Click "Create new project"
9. Wait for project provisioning (2-3 minutes)
10. Navigate to Settings → API
11. Copy and save:
    - Project URL: `https://[project-id].supabase.co`
    - Anon public key: `eyJ...`
    - Service role key: `eyJ...` (for MCP setup)

**Files Created/Modified**: None (credentials saved for later use)
**Definition of Done**: Supabase project is active and API credentials are saved

### T102.2 - Run database schema setup
**Description**: Create all necessary database tables and functions
**Prerequisites**: T102.1 completed
**Estimated Time**: 5 minutes

**Steps**:
1. In Supabase dashboard, navigate to "SQL Editor"
2. Open the file `project-planning/project-two/supabase-quick-setup.sql`
3. Copy the entire contents
4. Paste into Supabase SQL Editor
5. Click "Run" to execute the script
6. Verify no errors in execution
7. Navigate to "Table Editor" and confirm these tables exist:
   - profiles
   - class_groups
   - messages
   - group_members
   - friends
   - study_sessions
   - session_attendees

**Files Created/Modified**: None (database schema)
**Definition of Done**: All tables are created and visible in Supabase Table Editor

### T102.3 - Configure Supabase storage buckets
**Description**: Set up file storage for photos and videos
**Prerequisites**: T102.2 completed
**Estimated Time**: 3 minutes

**Steps**:
1. In Supabase dashboard, navigate to "Storage"
2. Verify these buckets exist (created by schema script):
   - `media` (for photos/videos)
   - `avatars` (for profile pictures)
3. If buckets don't exist, create them manually:
   - Click "Create bucket"
   - Name: "media", Public: No
   - Name: "avatars", Public: No
4. Navigate to "Policies" tab in Storage
5. Verify upload/view policies are active

**Files Created/Modified**: None (storage configuration)
**Definition of Done**: Both storage buckets exist with proper policies

### T102.4 - Test database connection
**Description**: Verify database is accessible and functioning
**Prerequisites**: T102.3 completed
**Estimated Time**: 2 minutes

**Steps**:
1. In Supabase SQL Editor, run: `SELECT * FROM profiles LIMIT 1;`
2. Should return empty result (no error)
3. Test RLS by running: `SELECT * FROM class_groups;`
4. Should return empty result (no error)
5. Check that storage is accessible from API

**Definition of Done**: All test queries execute without errors

## T103 - Configure MCP Integration

### T103.1 - Create personal access token
**Description**: Generate token for Cursor database access
**Prerequisites**: T102.1 completed
**Estimated Time**: 2 minutes

**Steps**:
1. Go to Supabase Dashboard → Account → Access Tokens
2. Click "Generate new token"
3. Name: "Studybara MCP Development"
4. Click "Generate token"
5. Copy token immediately (won't be shown again)
6. Save token securely for next step

**Files Created/Modified**: None (token saved for configuration)
**Definition of Done**: Personal access token is generated and saved

### T103.2 - Set up mcp.json configuration
**Description**: Configure Cursor to access Supabase directly
**Prerequisites**: T103.1 completed, project directory created
**Estimated Time**: 3 minutes

**Steps**:
1. In project root directory, create file `mcp.json`
2. Add this content (replace placeholders):
```json
{
  "mcpServers": {
    "supabase": {
      "command": "npx",
      "args": [
        "-y",
        "@supabase/mcp-server-supabase@latest",
        "--project-ref=YOUR_PROJECT_REF"
      ],
      "env": {
        "SUPABASE_ACCESS_TOKEN": "YOUR_PERSONAL_ACCESS_TOKEN"
      }
    }
  }
}
```
3. Replace `YOUR_PROJECT_REF` with project ID from Supabase URL
4. Replace `YOUR_PERSONAL_ACCESS_TOKEN` with token from T103.1
5. Ensure `mcp.json` is in `.gitignore`
6. Restart Cursor completely

**Files Created/Modified**:
- `mcp.json` (project root)
- `.gitignore` (add mcp.json if not present)

**Definition of Done**: MCP configuration file exists and agent can read database schema via MCP

### T103.3 - Test MCP database access
**Description**: Verify agent can understand database structure via MCP
**Prerequisites**: T103.2 completed
**Estimated Time**: 2 minutes

**Steps**:
1. In Cursor, open new chat
2. Ask: "Show me all tables in my Studybara database"
3. Agent should list: profiles, class_groups, messages, etc.
4. Ask: "Generate a query to count profiles"
5. Agent should provide SQL for human to run

**Definition of Done**: Agent successfully reads database schema via MCP and generates appropriate SQL

## T104 - Initialize Project Structure

### T104.1 - Create GitHub repository
**Description**: Set up version control for the project
**Prerequisites**: GitHub account
**Estimated Time**: 3 minutes

**Steps**:
1. Go to [github.com/new](https://github.com/new)
2. Repository name: "Studybara"
3. Description: "Educational Snapchat clone with smart study features"
4. Visibility: Public (required for submission)
5. Do NOT initialize with README, .gitignore, or license
6. Click "Create repository"
7. Copy the git remote URL for later use

**Files Created/Modified**: None (GitHub repository)
**Definition of Done**: Empty public GitHub repository exists

### T104.2 - Create React Native project
**Description**: Initialize new Expo React Native project
**Prerequisites**: Node.js installed, clean directory available
**Estimated Time**: 5 minutes

**Steps**:
1. Open terminal in clean directory (no spaces in path):
   ```bash
   cd ~/Desktop
   ```
2. Create new Expo project:
   ```bash
   npx create-expo-app studybara --template blank-typescript
   ```
3. Navigate to project directory:
   ```bash
   cd studybara
   ```
4. Verify project creation:
   ```bash
   ls -la
   ```
   Should see: App.tsx, package.json, etc.
5. Test initial run:
   ```bash
   npm start
   ```
6. Press 'i' to open iOS simulator
7. Verify "Open up App.tsx" screen appears
8. Stop development server with Ctrl+C

**Files Created/Modified**:
- Entire React Native project structure
- `App.tsx`
- `package.json`
- Various config files

**Definition of Done**: React Native project runs successfully on iOS simulator

### T104.3 - Install core dependencies
**Description**: Add all required packages for the project
**Prerequisites**: T104.2 completed
**Estimated Time**: 5 minutes

**Steps**:
1. In project directory, install dependencies:
   ```bash
   # Core backend
   npm install @supabase/supabase-js
   
   # UI framework - Using gluestack-ui instead of NativeBase
   npm install @gluestack-ui/themed @gluestack-style/react react-native-svg react-native-safe-area-context
   
   # Camera and media
   npm install expo-camera expo-media-library expo-image-picker
   
   # Navigation
   npm install @react-navigation/native @react-navigation/native-stack
   npm install react-native-screens react-native-gesture-handler
   
   # Utilities
   npm install react-native-uuid
   ```
2. For iOS, run:
   ```bash
   cd ios && pod install && cd ..
   ```
3. Verify installation by checking package.json dependencies

**Files Created/Modified**:
- `package.json` (dependencies added)
- `package-lock.json`
- `ios/Podfile.lock`

**Definition of Done**: All packages install without errors and appear in package.json

### T104.4 - Set up environment variables
**Description**: Configure API keys and sensitive configuration
**Prerequisites**: T104.3 completed, Supabase credentials from T102.1
**Estimated Time**: 3 minutes

**Steps**:
1. Create `.env.local` file in project root:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://[your-project-id].supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=[your-anon-key]
   ```
2. Replace placeholders with actual values from T102.1
3. Ensure `.env.local` is in `.gitignore`
4. Create `.env.example` for reference:
   ```
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url_here
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
   ```

**Files Created/Modified**:
- `.env.local` (with real credentials)
- `.env.example` (template)
- `.gitignore` (updated)

**Definition of Done**: Environment variables are set and .env.local is gitignored

### T104.5 - Configure project structure
**Description**: Create folder structure following AI-first principles
**Prerequisites**: T104.4 completed
**Estimated Time**: 5 minutes

**Steps**:
1. Create directory structure:
   ```bash
   mkdir -p src/{components,screens,hooks,services,constants,types}
   mkdir -p src/components/{auth,camera,groups,messages,ui}
   mkdir -p src/screens/{auth,main}
   mkdir -p src/services/{api,storage,ocr}
   ```
2. Create initial files with headers:
   ```bash
   touch src/constants/themes.ts
   touch src/types/index.ts
   touch src/services/supabase.ts
   ```
3. Move src files if needed and update imports

**Files Created/Modified**:
- Directory structure
- Placeholder files with proper headers

**Definition of Done**: Folder structure exists and follows AI-first organization

### T104.6 - Test initial project setup
**Description**: Verify everything works together
**Prerequisites**: T104.5 completed
**Estimated Time**: 3 minutes

**Steps**:
1. Start development server:
   ```bash
   npm start
   ```
2. Open iOS simulator (press 'i')
3. Verify app loads without errors
4. Check no red error screens
5. Test hot reload by modifying App.tsx text
6. Commit initial setup:
   ```bash
   git init
   git remote add origin [your-github-url]
   git add .
   git commit -m "Initial Studybara project setup"
   git branch -M main
   git push -u origin main
   ```

**Files Created/Modified**: Git repository initialized
**Definition of Done**: App runs on iOS, hot reload works, code committed to GitHub

## T201 - Implement Authentication System

### T201.1 - Create Supabase auth client
**Description**: Set up Supabase client for authentication
**Prerequisites**: T104 completed
**Estimated Time**: 10 minutes

**Steps**:
1. Create `src/services/supabase.ts`:
   ```typescript
   /**
    * @file supabase.ts - Supabase client configuration
    * @description Initializes Supabase client with auth and database access
    * @module services/supabase
    */
   
   import { createClient } from '@supabase/supabase-js'
   import { Database } from '../types/database'
   
   const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!
   const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!
   
   export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)
   ```
2. Create `src/types/database.ts` with TypeScript definitions
3. Test client connection

**Files Created/Modified**:
- `src/services/supabase.ts`
- `src/types/database.ts`

**Definition of Done**: Supabase client connects without errors

### T201.2 - Build login screen component
**Description**: Create user login interface with test user bypass
**Prerequisites**: T201.1 completed
**Estimated Time**: 25 minutes (updated for test user feature)

**Steps**:
1. Create `src/screens/auth/LoginScreen.tsx`
2. Build form with email and password fields
3. Add login button and validation
4. **ADD: Test User Login Button for Demo**:
   ```typescript
   const handleTestUserLogin = () => {
     // Mock authentication for demo purposes
     setUser({
       id: 'test-user-123',
       email: 'demo@studybara.app',
       username: 'DemoStudent',
       display_name: 'Demo Student'
     });
     navigation.navigate('MainTabs');
   };
   ```
5. Include navigation to signup screen
6. Use gluestack-ui components for UI
7. Add proper TypeScript types
8. Include JSDoc documentation

**Files Created/Modified**:
- `src/screens/auth/LoginScreen.tsx`

**Definition of Done**: Login screen renders with form fields, navigation, and test user bypass button

### T201.3 - Build signup screen component
**Description**: Create user registration interface
**Prerequisites**: T201.2 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Create `src/screens/auth/SignupScreen.tsx`
2. Build form with email, password, username fields
3. Add signup button and validation
4. Include navigation to login screen
5. Create profile record after auth signup
6. Use gluestack-ui components for UI
7. Add proper TypeScript types and JSDoc

**Files Created/Modified**:
- `src/screens/auth/SignupScreen.tsx`

**Definition of Done**: Signup screen renders and creates user profiles

### T201.4 - Implement auth state management
**Description**: Create authentication context and hooks
**Prerequisites**: T201.3 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Create `src/hooks/useAuth.ts`:
   - Track current user state
   - Provide login/logout functions
   - Handle session persistence
2. Create `src/contexts/AuthContext.tsx`:
   - Wrap app with auth provider
   - Manage global auth state
3. Add auth state checking utilities
4. Include proper TypeScript and JSDoc

**Files Created/Modified**:
- `src/hooks/useAuth.ts`
- `src/contexts/AuthContext.tsx`

**Definition of Done**: Auth state persists across app restarts

### T201.5 - Add auth navigation flow
**Description**: Implement conditional navigation based on auth state
**Prerequisites**: T201.4 completed
**Estimated Time**: 15 minutes

**Steps**:
1. Update `App.tsx` to use auth context
2. Show auth screens when not logged in
3. Show main app when logged in
4. Add loading state for auth check
5. Test navigation flow

**Files Created/Modified**:
- `App.tsx`

**Definition of Done**: App shows correct screens based on authentication status

### T201.6 - Test authentication system
**Description**: Verify complete auth flow works
**Prerequisites**: T201.5 completed
**Estimated Time**: 10 minutes

**Steps**:
1. Test user signup flow:
   - Enter valid email/password/username
   - Verify profile is created in Supabase
   - Check user is logged in automatically
2. Test logout and login flow:
   - Log out successfully
   - Log back in with credentials
   - Verify session persistence
3. Test error handling:
   - Invalid email format
   - Weak password
   - Duplicate username
4. Test on iOS simulator with network conditions

**Definition of Done**: All auth flows work without errors and persist correctly

## T202 - Create Theme System

### T202.1 - Define color themes for Study/Social modes
**Description**: Create color palettes for mode differentiation
**Prerequisites**: T201 completed
**Estimated Time**: 10 minutes

**Steps**:
1. Create `src/constants/themes.ts`:
   ```typescript
   /**
    * @file themes.ts - Color theme definitions
    * @description Defines Study and Social mode color palettes
    * @module constants/themes
    */
   
   export const studyTheme = {
     name: 'study',
     colors: {
       background: '#FFFFFF',
       text: '#00171F',
       primary: '#003459',
       secondary: '#007EA7',
       accent: '#00A8E8',
       // ... complete theme from color-themes.js
     }
   }
   
   export const socialTheme = {
     name: 'social',
     colors: {
       background: '#0C0F0A',
       text: '#FFFFFF',
       primary: '#FF206E',
       secondary: '#41EAD4',
       accent: '#FBFF12',
       // ... complete theme from color-themes.js
     }
   }
   ```
2. Copy complete theme definitions from `project-planning/project-two/color-themes.js`
3. Add TypeScript types for theme structure

**Files Created/Modified**:
- `src/constants/themes.ts`

**Definition of Done**: Theme objects are defined with all required color properties

### T202.2 - Create theme context provider
**Description**: Set up global theme state management
**Prerequisites**: T202.1 completed
**Estimated Time**: 15 minutes

**Steps**:
1. Create `src/contexts/ThemeContext.tsx`:
   - Manage current theme state
   - Provide theme switching function
   - Export theme context and provider
2. Create `src/hooks/useTheme.ts`:
   - Access current theme
   - Get theme switching function
   - Include TypeScript types
3. Add JSDoc documentation to all functions

**Files Created/Modified**:
- `src/contexts/ThemeContext.tsx`
- `src/hooks/useTheme.ts`

**Definition of Done**: Theme context provides theme switching functionality

### T202.3 - Implement theme switching logic
**Description**: Connect theme system to mode toggle
**Prerequisites**: T202.2 completed
**Estimated Time**: 10 minutes

**Steps**:
1. Create mode state management (study/social)
2. Auto-switch theme when mode changes
3. Persist mode preference in AsyncStorage
4. Add theme switching animations/transitions

**Files Created/Modified**:
- Updated `src/hooks/useTheme.ts`

**Definition of Done**: Mode changes automatically update theme colors

### T202.4 - Test theme system
**Description**: Verify theme switching works correctly
**Prerequisites**: T202.3 completed
**Estimated Time**: 5 minutes

**Steps**:
1. Create test component with theme colors
2. Toggle between study/social modes
3. Verify colors change immediately
4. Test theme persistence across app restarts
5. Check on iOS simulator

**Definition of Done**: Theme switching works smoothly and persists correctly

## T301 - Build Camera Module

### T301.1 - Set up expo-camera permissions
**Description**: Configure camera permissions for iOS
**Prerequisites**: T202 completed
**Estimated Time**: 10 minutes

**Steps**:
1. Update `app.json` to include camera permissions:
   ```json
   {
     "expo": {
       "plugins": [
         [
           "expo-camera",
           {
             "cameraPermission": "Allow Studybara to access your camera to capture study materials and social content."
           }
         ]
       ]
     }
   }
   ```
2. Create `src/hooks/useCamera.ts`:
   - Request camera permissions
   - Handle permission states
   - Provide permission checking utilities
3. Add proper error handling for denied permissions

**Files Created/Modified**:
- `app.json`
- `src/hooks/useCamera.ts`

**Definition of Done**: Camera permissions are properly requested and handled

### T301.2 - Create basic camera view component
**Description**: Build main camera interface
**Prerequisites**: T301.1 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Create `src/components/camera/CameraView.tsx`:
   - Initialize expo-camera
   - Handle camera preview
   - Add front/back camera toggle
   - Include permission checking
   - Use theme-aware styling
2. Add proper TypeScript types and JSDoc
3. Handle camera initialization errors

**Files Created/Modified**:
- `src/components/camera/CameraView.tsx`

**Definition of Done**: Camera preview shows on screen without errors

### T301.3 - Implement photo capture functionality
**Description**: Add ability to take photos
**Prerequisites**: T301.2 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Add capture button to camera view
2. Implement photo capture function:
   - Use camera.takePictureAsync()
   - Handle capture errors
   - Show photo preview after capture
   - Save to device temporarily
3. Add capture button styling based on current theme
4. Include loading states during capture

**Files Created/Modified**:
- Updated `src/components/camera/CameraView.tsx`

**Definition of Done**: Tapping capture button successfully takes photos

### T301.4 - Add camera preview and controls
**Description**: Build photo preview and additional camera controls
**Prerequisites**: T301.3 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Create photo preview screen:
   - Show captured photo
   - Add retake/confirm buttons
   - Include text overlay option
2. Add camera controls:
   - Flash toggle
   - Camera flip (front/back)
   - Basic zoom if supported
3. Use theme colors for all UI elements

**Files Created/Modified**:
- `src/components/camera/PhotoPreview.tsx`
- Updated `src/components/camera/CameraView.tsx`

**Definition of Done**: Photo preview shows with working controls

### T301.5 - Test camera functionality
**Description**: Verify complete camera system works
**Prerequisites**: T301.4 completed
**Estimated Time**: 10 minutes

**Steps**:
1. Test on iOS simulator (limited camera functionality)
2. Test permission flow:
   - Deny permission initially
   - Grant permission and verify camera works
3. Test photo capture:
   - Take multiple photos
   - Verify preview shows correctly
   - Test retake functionality
4. Test camera controls:
   - Front/back camera switch
   - Flash toggle (if available)
5. Test with both study/social themes

**Definition of Done**: All camera functionality works on iOS without errors

## T302 - Implement Mode Toggle System

### T302.1 - Create mode toggle UI component
**Description**: Build visual mode switching interface
**Prerequisites**: T301 completed
**Estimated Time**: 15 minutes

**Steps**:
1. Create `src/components/camera/ModeToggle.tsx`:
   - Toggle switch between Study/Social
   - Use segmented control style
   - Apply theme-appropriate colors
   - Smooth transition animations
2. Add TypeScript interfaces for mode state
3. Include JSDoc documentation

**Files Created/Modified**:
- `src/components/camera/ModeToggle.tsx`

**Definition of Done**: Mode toggle component renders with smooth animations

### T302.2 - Add visual mode indicators
**Description**: Create clear visual feedback for current mode
**Prerequisites**: T302.1 completed
**Estimated Time**: 10 minutes

**Steps**:
1. Add mode indicator badges/icons
2. Change capture button appearance by mode:
   - Study mode: Blue tones
   - Social mode: Pink/vibrant tones
3. Add background color changes
4. Include mode labels and descriptions

**Files Created/Modified**:
- Updated `src/components/camera/ModeToggle.tsx`
- Updated `src/components/camera/CameraView.tsx`

**Definition of Done**: Current mode is visually obvious at all times

### T302.3 - Connect mode to theme system
**Description**: Integrate mode switching with global theme
**Prerequisites**: T302.2 completed
**Estimated Time**: 10 minutes

**Steps**:
1. Connect mode toggle to theme context
2. Update theme when mode changes
3. Ensure all camera UI respects current theme
4. Add smooth theme transition effects

**Files Created/Modified**:
- Updated `src/components/camera/ModeToggle.tsx`
- Updated `src/hooks/useTheme.ts`

**Definition of Done**: Mode changes update global app theme

### T302.4 - Test mode switching
**Description**: Verify mode system works correctly
**Prerequisites**: T302.3 completed
**Estimated Time**: 5 minutes

**Steps**:
1. Toggle between Study and Social modes
2. Verify theme colors change immediately
3. Check capture button appearance updates
4. Test mode persistence across screens
5. Verify smooth animations

**Definition of Done**: Mode switching is smooth and visually clear

## T401 - Build Groups Feature

### T401.1 - Create groups list screen
**Description**: Display user's class groups
**Prerequisites**: T302 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Create `src/screens/main/GroupsScreen.tsx`:
   - List user's joined groups
   - Show group details (name, member count)
   - Add navigation to group details
   - Include create/join group buttons
2. Create `src/hooks/useGroups.ts`:
   - Fetch user's groups from Supabase
   - Manage groups state
   - Handle loading/error states
3. Add proper TypeScript types and JSDoc

**Files Created/Modified**:
- `src/screens/main/GroupsScreen.tsx`
- `src/hooks/useGroups.ts`

**Definition of Done**: Groups list displays (empty initially) with navigation

### T401.2 - Implement create group functionality
**Description**: Allow users to create new class groups
**Prerequisites**: T401.1 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Create `src/components/groups/CreateGroup.tsx`:
   - Form for group details (name, course code, university)
   - Generate invite code automatically
   - Submit to Supabase class_groups table
   - Add user as admin to group_members
2. Add form validation and error handling
3. Navigate back to groups list after creation

**Files Created/Modified**:
- `src/components/groups/CreateGroup.tsx`
- Updated `src/hooks/useGroups.ts`

**Definition of Done**: Users can create groups that appear in their groups list

### T401.3 - Build join group interface
**Description**: Allow users to join groups via invite code
**Prerequisites**: T401.2 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Create `src/components/groups/JoinGroup.tsx`:
   - Input field for invite code
   - Validate code exists in database
   - Add user to group_members table
   - Show group preview before joining
2. Add error handling for invalid codes
3. Prevent joining same group twice

**Files Created/Modified**:
- `src/components/groups/JoinGroup.tsx`
- Updated `src/hooks/useGroups.ts`

**Definition of Done**: Users can join groups using valid invite codes

### T401.4 - Add group invite code system
**Description**: Display and share group invite codes
**Prerequisites**: T401.3 completed
**Estimated Time**: 15 minutes

**Steps**:
1. Create group details screen showing invite code
2. Add copy-to-clipboard functionality
3. Display QR code for easy sharing
4. Add share sheet integration for iOS

**Files Created/Modified**:
- `src/components/groups/GroupDetails.tsx`

**Definition of Done**: Group invite codes can be viewed and shared

### T401.5 - Test groups functionality
**Description**: Verify complete groups system works
**Prerequisites**: T401.4 completed
**Estimated Time**: 10 minutes

**Steps**:
1. Create a test group:
   - Fill out group creation form
   - Verify group appears in list
   - Check invite code is generated
2. Test joining group:
   - Use invite code to join
   - Verify member count increases
   - Check group appears in joiner's list
3. Test error cases:
   - Invalid invite codes
   - Duplicate group joins
   - Network errors

**Definition of Done**: Groups can be created, joined, and shared successfully

## T501 - Implement Storage and Messaging

### T501.1 - Set up file upload service
**Description**: Create service for uploading photos to Supabase storage
**Prerequisites**: T401 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Create `src/services/storage/uploadService.ts`:
   ```typescript
   /**
    * @file uploadService.ts - File upload to Supabase storage
    * @description Handles photo/video uploads with proper naming and organization
    * @module services/storage
    */
   
   export const uploadPhoto = async (uri: string, userId: string): Promise<string> => {
     // Implementation for uploading to Supabase storage
   }
   ```
2. Handle file naming (user ID + timestamp)
3. Add progress tracking for uploads
4. Include error handling and retry logic
5. Add TypeScript types and JSDoc

**Files Created/Modified**:
- `src/services/storage/uploadService.ts`

**Definition of Done**: Photos upload to Supabase storage and return public URLs

### T501.2 - Create message creation logic
**Description**: Build system to create messages in database
**Prerequisites**: T501.1 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Create `src/services/api/messageService.ts`:
   - Create study mode messages (permanent)
   - Create social mode messages (ephemeral)
   - Link to appropriate group or recipient
   - Handle message metadata
2. Add message validation
3. Include proper TypeScript types and JSDoc

**Files Created/Modified**:
- `src/services/api/messageService.ts`

**Definition of Done**: Messages are created in database with correct mode settings

### T501.3 - Implement study mode message storage
**Description**: Handle permanent storage of study content
**Prerequisites**: T501.2 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Integrate upload service with message creation
2. Store messages with group_id for study mode
3. Add content classification (whiteboard, notes, etc.)
4. Prepare for OCR text storage
5. Test with captured photos

**Files Created/Modified**:
- Updated `src/services/api/messageService.ts`
- Integration in camera components

**Definition of Done**: Study mode photos are permanently stored in group vaults

### T501.4 - Build social mode ephemeral messaging
**Description**: Implement disappearing message system
**Prerequisites**: T501.3 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Add expiration logic to social messages:
   - Set expires_at timestamp
   - Default 10-second viewing time
   - Mark as viewed when opened
2. Add message viewing restrictions
3. Implement auto-cleanup of expired messages

**Files Created/Modified**:
- Updated `src/services/api/messageService.ts`

**Definition of Done**: Social mode messages disappear after viewing/expiration

### T501.5 - Add message display components
**Description**: Create UI to display messages/content
**Prerequisites**: T501.4 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Create `src/components/messages/MessagesList.tsx`:
   - Display study content for groups
   - Show social messages for friends
   - Handle different content types
   - Add loading states
2. Create `src/components/messages/MessageCard.tsx`:
   - Individual message display
   - Theme-aware styling
   - Tap to view functionality

**Files Created/Modified**:
- `src/components/messages/MessagesList.tsx`
- `src/components/messages/MessageCard.tsx`

**Definition of Done**: Messages display correctly in their respective contexts

### T501.6 - Test messaging system
**Description**: Verify complete messaging functionality
**Prerequisites**: T501.5 completed
**Estimated Time**: 15 minutes

**Steps**:
1. Test study mode messaging:
   - Capture photo in study mode
   - Verify it appears in group vault
   - Check it persists permanently
2. Test social mode messaging:
   - Send photo to friend in social mode
   - Verify it expires after viewing
   - Check it's removed from database
3. Test edge cases:
   - Network failures during upload
   - Large photo files
   - Multiple rapid captures

**Definition of Done**: Both messaging modes work correctly with proper persistence

## T601 - Add OCR Processing

### T601.1 - Set up Google Vision API
**Description**: Configure OCR service for text extraction
**Prerequisites**: T501 completed, Google Cloud account
**Estimated Time**: 15 minutes

**Steps**:
1. Create Google Cloud project and enable Vision API
2. Generate API key for Vision API
3. Add API key to environment variables:
   ```
   EXPO_PUBLIC_GOOGLE_VISION_API_KEY=your_api_key_here
   ```
4. Create `src/services/ocr/visionService.ts`:
   - Configure Vision API client
   - Add text detection function
   - Handle API errors and rate limits

**Files Created/Modified**:
- `.env.local` (add Vision API key)
- `src/services/ocr/visionService.ts`

**Definition of Done**: Vision API is configured and can be called

### T601.2 - Implement OCR text extraction
**Description**: Extract text from captured photos
**Prerequisites**: T601.1 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Create `src/services/ocr/ocrService.ts`:
   ```typescript
   /**
    * @file ocrService.ts - OCR text extraction service
    * @description Extracts text from images using Google Vision API
    * @module services/ocr
    */
   
   export const extractTextFromImage = async (imageUri: string): Promise<{
     text: string;
     confidence: number;
   }> => {
     // Implementation for OCR processing
   }
   ```
2. Convert image to base64 for API
3. Parse Vision API response
4. Add confidence scoring
5. Include error handling and timeouts

**Files Created/Modified**:
- `src/services/ocr/ocrService.ts`

**Definition of Done**: OCR service extracts text from photos

### T601.3 - Add OCR results to study messages
**Description**: Integrate OCR with study mode message creation
**Prerequisites**: T601.2 completed
**Estimated Time**: 15 minutes

**Steps**:
1. Process OCR when creating study mode messages
2. Store extracted text in ocr_text field
3. Add OCR processing indicator in UI
4. Handle OCR failures gracefully
5. Show OCR results to user for verification

**Files Created/Modified**:
- Updated `src/services/api/messageService.ts`
- Updated camera components

**Definition of Done**: Study mode photos include extracted text in database

### T601.4 - Create search functionality
**Description**: Enable searching through OCR text
**Prerequisites**: T601.3 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Create `src/components/groups/GroupSearch.tsx`:
   - Search input component
   - Real-time search results
   - Highlight matching text
2. Add search hook for database queries:
   - Full-text search on ocr_text
   - Search within specific groups
   - Sort by relevance

**Files Created/Modified**:
- `src/components/groups/GroupSearch.tsx`
- `src/hooks/useSearch.ts`

**Definition of Done**: Users can search and find study content by text

### T601.5 - Test OCR system
**Description**: Verify OCR and search functionality
**Prerequisites**: T601.4 completed
**Estimated Time**: 10 minutes

**Steps**:
1. Test OCR accuracy:
   - Take photos of printed text
   - Take photos of handwritten notes
   - Take photos of whiteboards
   - Verify text extraction quality
2. Test search functionality:
   - Search for extracted text
   - Verify results are relevant
   - Test partial word matching
3. Test error handling:
   - Photos with no text
   - API failures
   - Network timeouts

**Definition of Done**: OCR extracts text accurately and search finds relevant content

## T701 - Navigation and Polish

### T701.1 - Implement tab navigation
**Description**: Create main app navigation structure
**Prerequisites**: T601 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Set up React Navigation tab navigator
2. Create main screens:
   - Camera (center, prominent)
   - Groups (left)
   - Friends (right)
   - Profile (far right)
3. Add tab bar icons and theming
4. Integrate with auth navigation

**Files Created/Modified**:
- `src/navigation/TabNavigator.tsx`
- Updated `App.tsx`

**Definition of Done**: Tab navigation works smoothly between all screens

### T701.2 - Add loading states and error handling
**Description**: Improve user experience with proper feedback
**Prerequisites**: T701.1 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Add loading spinners for:
   - Photo upload
   - OCR processing
   - Group creation/joining
   - Message sending
2. Add error messages for:
   - Network failures
   - Permission denials
   - Invalid inputs
3. Add retry mechanisms for failed operations

**Files Created/Modified**:
- `src/components/ui/LoadingSpinner.tsx`
- `src/components/ui/ErrorMessage.tsx`
- Updated service files

**Definition of Done**: App provides clear feedback for all operations

### T701.3 - Implement real-time subscriptions
**Description**: Add live updates for new content
**Prerequisites**: T701.2 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Set up Supabase real-time subscriptions:
   - New messages in groups
   - Friend requests
   - Group invitations
2. Update UI when new data arrives
3. Add notification badges for new content

**Files Created/Modified**:
- `src/hooks/useRealtime.ts`
- Updated group and message components

**Definition of Done**: New content appears immediately without refresh

### T701.4 - Add final UI polish
**Description**: Improve overall user experience
**Prerequisites**: T701.3 completed
**Estimated Time**: 15 minutes

**Steps**:
1. Add smooth animations between screens
2. Improve touch feedback for buttons
3. Add haptic feedback for iOS
4. Polish theme transitions
5. Add app icons and splash screen

**Files Created/Modified**:
- Updated UI components
- `app.json` (icons and splash)

**Definition of Done**: App feels polished and responsive

### T701.5 - Test complete user flow
**Description**: End-to-end testing of all features
**Prerequisites**: T701.4 completed
**Estimated Time**: 20 minutes

**Steps**:
1. Complete user journey test:
   - Sign up new user
   - Create a class group
   - Share invite code (copy/paste)
   - Join group with second user
   - Take study photo with OCR
   - Search for OCR content
   - Send social photo that disappears
2. Test on iOS simulator thoroughly
3. Verify all features work together

**Definition of Done**: Complete user flow works without errors

## T801 - Deployment and Final Testing

### T801.1 - Build for iOS deployment
**Description**: Prepare app for deployment
**Prerequisites**: T701 completed
**Estimated Time**: 15 minutes

**Steps**:
1. Update app.json with proper metadata:
   - App name: "Studybara"
   - Version: "1.0.0"
   - iOS bundle identifier
   - App description
2. Build app bundle:
   ```bash
   expo build:ios
   ```
3. Test built version on simulator

**Files Created/Modified**:
- `app.json` (production config)

**Definition of Done**: App builds successfully for iOS

### T801.2 - Deploy to Expo platform
**Description**: Publish app for public access
**Prerequisites**: T801.1 completed
**Estimated Time**: 10 minutes

**Steps**:
1. Publish to Expo:
   ```bash
   expo publish
   ```
2. Test published version via Expo Go
3. Get public URL for submission
4. Verify app loads from published URL

**Files Created/Modified**: None (deployment)
**Definition of Done**: App is publicly accessible via Expo

### T801.3 - Perform end-to-end testing
**Description**: Final comprehensive testing
**Prerequisites**: T801.2 completed
**Estimated Time**: 25 minutes

**Steps**:
1. Test all features on published app:
   - Authentication flow
   - Camera and mode switching
   - Group creation and joining
   - OCR processing and search
   - Social messaging
   - Real-time updates
2. Test with multiple users (create test accounts)
3. Verify performance is acceptable
4. Test edge cases and error scenarios

**Definition of Done**: All features work correctly in production environment

### T801.4 - Update documentation
**Description**: Finalize project documentation
**Prerequisites**: T801.3 completed
**Estimated Time**: 15 minutes

**Steps**:
1. Update README.md with:
   - Project description
   - Setup instructions
   - Feature list
   - Deployment URL
   - Screenshots
2. Commit final code changes
3. Create release tag in GitHub

**Files Created/Modified**:
- `README.md`

**Definition of Done**: Documentation is complete and up-to-date

### T801.5 - Final MVP validation
**Description**: Confirm MVP meets all requirements
**Prerequisites**: T801.4 completed
**Estimated Time**: 10 minutes

**Steps**:
1. Verify MVP checklist:
   - ✅ User authentication working
   - ✅ Camera with Study/Social modes
   - ✅ OCR processing functional
   - ✅ Groups creation and joining
   - ✅ Message storage and retrieval
   - ✅ Search functionality
   - ✅ App deployed and accessible
2. Test app performance (< 3 second operations)
3. Confirm all user stories implemented

**Definition of Done**: MVP is complete and meets all success criteria

## Testing Notes

- Use iOS Simulator for development testing
- Test camera functionality may be limited on simulator
- Create multiple test accounts for group testing
- Use real device for final camera/OCR testing if available
- All API calls should complete within 3 seconds
- Test with airplane mode to verify error handling
- Verify app works after cold start (not just hot reload)