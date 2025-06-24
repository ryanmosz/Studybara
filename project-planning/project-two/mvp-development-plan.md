# StudySnap MVP Development Plan

## 1. Executive Summary

StudySnap is a dual-mode camera app that intelligently separates academic content (saved permanently with OCR) from social content (disappears after viewing). This plan guides implementation from zero to a working MVP by Tuesday 8 PM CT, focusing on core features: authentication, dual-mode camera, OCR processing, class groups, and ephemeral messaging.

## 2. Technical Architecture Overview

### Architecture Diagram
```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (Mobile)                      │
├─────────────────────────────────────────────────────────────┤
│  React Native + Expo SDK 53 + TypeScript + Gluestack UI     │
│  ├── Screens (Auth, Camera, Groups, Vault, Social)          │
│  ├── Components (ModeToggle, CameraView, MessageCard)       │
│  └── Services (OCR, Supabase Client, Image Processing)      │
└────────────────────┬───────────────────────────────────────┘
                     │ HTTPS/WSS
┌────────────────────▼───────────────────────────────────────┐
│                    Backend (Supabase)                        │
├─────────────────────────────────────────────────────────────┤
│  ├── PostgreSQL Database (RLS enabled)                      │
│  ├── Authentication Service                                 │
│  ├── Storage Service (images/videos)                        │
│  ├── Realtime Subscriptions                                 │
│  └── Edge Functions (future)                                │
└────────────────────┬───────────────────────────────────────┘
                     │
┌────────────────────▼───────────────────────────────────────┐
│              External Services (MVP)                         │
├─────────────────────────────────────────────────────────────┤
│  ├── OCR API (Google Vision API)                            │
│  └── Expo EAS (deployment)                                  │
└─────────────────────────────────────────────────────────────┘
```

### Tech Stack Justification
- **React Native + Expo**: Fastest path to cross-platform MVP, developer already familiar
- **Supabase**: All-in-one backend with auth, database, storage, realtime - perfect for rapid development
- **TypeScript**: Type safety reduces bugs, better IDE support
- **Gluestack UI**: Pre-built components with excellent theming support
- **Google Vision API**: Reliable OCR with good accuracy for whiteboards/notes

## 3. Data Model & Schemas

### Core Entities

#### profiles
```sql
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for username lookups
CREATE INDEX idx_profiles_username ON profiles(username);
```

#### messages (Unified table for both modes)
```sql
CREATE TABLE public.messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  sender_id UUID REFERENCES public.profiles(id) NOT NULL,
  content_type TEXT NOT NULL CHECK (content_type IN ('photo', 'video', 'text')),
  message_mode TEXT NOT NULL CHECK (message_mode IN ('study', 'social')),
  
  -- Content fields
  media_url TEXT,
  text_content TEXT,
  thumbnail_url TEXT,
  
  -- Study mode specific
  group_id UUID REFERENCES public.class_groups(id),
  ocr_text TEXT,
  content_tags TEXT[],
  
  -- Social mode specific
  recipient_id UUID REFERENCES public.profiles(id),
  expires_at TIMESTAMP WITH TIME ZONE,
  viewed BOOLEAN DEFAULT FALSE,
  viewed_at TIMESTAMP WITH TIME ZONE,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Performance indexes
CREATE INDEX idx_messages_group_id ON messages(group_id) WHERE message_mode = 'study';
CREATE INDEX idx_messages_recipient_id ON messages(recipient_id) WHERE message_mode = 'social';
CREATE INDEX idx_messages_ocr_search ON messages USING gin(to_tsvector('english', ocr_text));
```

#### class_groups
```sql
CREATE TABLE public.class_groups (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  course_code TEXT NOT NULL,
  university TEXT NOT NULL,
  semester TEXT NOT NULL,
  invite_code TEXT UNIQUE NOT NULL DEFAULT generate_invite_code(),
  creator_id UUID REFERENCES public.profiles(id) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### group_members
```sql
CREATE TABLE public.group_members (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  group_id UUID REFERENCES public.class_groups(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  role TEXT DEFAULT 'member' CHECK (role IN ('admin', 'moderator', 'member')),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(group_id, user_id)
);
```

#### friends
```sql
CREATE TABLE public.friends (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  friend_id UUID REFERENCES public.profiles(id) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'blocked')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, friend_id)
);
```

### RLS Policies
```sql
-- Messages: Study content visible to group members
CREATE POLICY "Study messages viewable by group members" ON messages
  FOR SELECT USING (
    message_mode = 'study' AND
    EXISTS (
      SELECT 1 FROM group_members
      WHERE group_members.group_id = messages.group_id
      AND group_members.user_id = auth.uid()
    )
  );

-- Messages: Social content visible to participants
CREATE POLICY "Social messages viewable by participants" ON messages
  FOR SELECT USING (
    message_mode = 'social' AND
    (sender_id = auth.uid() OR recipient_id = auth.uid())
  );
```

## 4. API & Integration Contracts

### Authentication Endpoints (Supabase Auth)

| Method | Endpoint | Request | Response | Auth |
|--------|----------|---------|----------|------|
| POST | /auth/v1/signup | `{email, password, options: {data: {username}}}` | `{user, session}` | None |
| POST | /auth/v1/token?grant_type=password | `{email, password}` | `{user, session}` | None |
| POST | /auth/v1/logout | None | `{}` | Bearer |
| GET | /auth/v1/user | None | `{user}` | Bearer |

### Supabase Database Operations (via JS Client)

```typescript
// Create group
const { data, error } = await supabase
  .from('class_groups')
  .insert({
    name: 'Calculus II',
    course_code: 'MATH 220',
    university: 'State University',
    semester: 'Spring 2025'
  })
  .select()
  .single();

// Upload and create message
const { data: upload } = await supabase.storage
  .from('media')
  .upload(`${userId}/${timestamp}.jpg`, file);

const { data: message } = await supabase
  .from('messages')
  .insert({
    sender_id: userId,
    content_type: 'photo',
    message_mode: 'study',
    media_url: upload.path,
    group_id: groupId,
    ocr_text: ocrResult.text
  });

// Real-time subscription
const subscription = supabase
  .channel('group-messages')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'messages',
    filter: `group_id=eq.${groupId}`
  }, handleNewMessage)
  .subscribe();
```

### OCR Integration (Google Vision API)

```typescript
// Request format
POST https://vision.googleapis.com/v1/images:annotate
{
  "requests": [{
    "image": {
      "content": base64Image
    },
    "features": [{
      "type": "TEXT_DETECTION",
      "maxResults": 1
    }]
  }]
}

// Response format
{
  "responses": [{
    "textAnnotations": [{
      "description": "Complete extracted text",
      "boundingPoly": {...}
    }]
  }]
}
```

## 5. Epic & Milestone Breakdown (Roadmap)

### Sprint Overview (Monday 6 PM - Tuesday 8 PM)

#### Milestone 1: Foundation (Monday 6-10 PM)
**Goal**: Project setup and authentication working

**User Stories**:
- As a user, I can sign up with email/password (M)
- As a user, I can log in and see a home screen (S)

**Technical Tasks**:
- Set up React Native project with TypeScript
- Configure Supabase client
- Implement auth screens
- Create navigation structure

**Dependencies**: None

#### Milestone 2: Core Camera (Monday 10 PM - Tuesday 2 AM)
**Goal**: Camera with mode toggle capturing photos

**User Stories**:
- As a user, I can toggle between Study and Social modes (S)
- As a user, I can take a photo in either mode (L)
- As a user, I can see different UI themes per mode (M)

**Technical Tasks**:
- Implement camera view with expo-camera
- Create mode toggle component
- Apply theme switching
- Handle photo capture and preview

**Dependencies**: Auth complete

#### Milestone 3: Groups & Storage (Tuesday 8 AM - 12 PM)
**Goal**: Groups functional with content storage

**User Stories**:
- As a student, I can create a class group (M)
- As a student, I can join a group with invite code (M)
- As a user, study photos are saved to group vault (L)

**Technical Tasks**:
- Create groups screens
- Implement invite code system
- Set up Supabase storage
- Handle media upload pipeline

**Dependencies**: Camera working

#### Milestone 4: OCR & Social (Tuesday 12-4 PM)
**Goal**: OCR processing and ephemeral messages

**User Stories**:
- As a student, my study photos are OCR processed (L)
- As a user, I can send disappearing photos to friends (L)
- As a user, I can search study content (M)

**Technical Tasks**:
- Integrate Google Vision API
- Implement social messaging flow
- Add search functionality
- Handle message expiration

**Dependencies**: Storage working

#### Milestone 5: Polish & Deploy (Tuesday 4-8 PM)
**Goal**: MVP ready for submission

**User Stories**:
- As a user, I see loading states and errors handled (M)
- As a user, the app is responsive and fast (M)

**Technical Tasks**:
- Add error boundaries
- Implement loading states
- Deploy to Expo/web
- Final testing

**Dependencies**: All features complete

## 6. Detailed Task Board (Backlog Grooming)

### Setup & Configuration Tasks

| Task | Description | Definition of Done | Effort |
|------|-------------|-------------------|--------|
| T001 | Create Expo project with TypeScript | Project runs on simulator, TypeScript configured | S |
| T002 | Install and configure Supabase client | Can connect to Supabase instance | S |
| T003 | Set up navigation structure | Tab navigation working with placeholder screens | M |
| T004 | Configure Gluestack UI theme | Dual themes (study/social) switchable | M |
| T005 | Set up environment variables | .env.local with Supabase keys | S |

### Authentication Tasks

| Task | Description | Definition of Done | Effort |
|------|-------------|-------------------|--------|
| T101 | Create signup screen UI | Form with email, password, username fields | M |
| T102 | Implement signup logic | User created in Supabase, profile created | M |
| T103 | Create login screen UI | Form with email, password fields | S |
| T104 | Implement login logic | User authenticated, token stored | M |
| T105 | Add auth state management | Global auth context, persistence | M |

### Camera Module Tasks

| Task | Description | Definition of Done | Effort |
|------|-------------|-------------------|--------|
| T201 | Set up expo-camera | Camera preview showing | M |
| T202 | Create mode toggle UI | Toggle between study/social with visual feedback | M |
| T203 | Implement capture button | Takes photo, shows preview | M |
| T204 | Apply theme per mode | Colors change when mode changes | S |
| T205 | Handle camera permissions | Proper permission flow | S |

### Groups Feature Tasks

| Task | Description | Definition of Done | Effort |
|------|-------------|-------------------|--------|
| T301 | Create group creation screen | Form for name, course code, university | M |
| T302 | Implement create group logic | Group created in database, creator is admin | M |
| T303 | Create join group screen | Input for invite code | S |
| T304 | Implement join logic | User added to group_members | M |
| T305 | Create groups list screen | Shows user's groups | M |

### Storage & Messaging Tasks

| Task | Description | Definition of Done | Effort |
|------|-------------|-------------------|--------|
| T401 | Set up Supabase storage buckets | Media bucket created with RLS | S |
| T402 | Implement photo upload | Photos upload to Supabase storage | L |
| T403 | Create study message | Message saved with group_id | M |
| T404 | Create social message | Message saved with recipient_id and expiry | M |
| T405 | Implement message viewing | Different UI for study vs social | L |

### OCR Integration Tasks

| Task | Description | Definition of Done | Effort |
|------|-------------|-------------------|--------|
| T501 | Set up Google Vision API | API key configured, client initialized | M |
| T502 | Implement OCR processing | Text extracted from photos | L |
| T503 | Save OCR results | ocr_text field populated in messages | S |
| T504 | Create search UI | Search bar in group vault | M |
| T505 | Implement search logic | Full-text search working | M |

### Polish Tasks

| Task | Description | Definition of Done | Effort |
|------|-------------|-------------------|--------|
| T601 | Add loading indicators | Spinners during async operations | M |
| T602 | Implement error handling | User-friendly error messages | M |
| T603 | Add empty states | Helpful messages when no content | S |
| T604 | Performance optimization | App feels responsive | M |
| T605 | Deploy to Expo | Accessible via Expo Go or web | M |

## 7. AI/ML Component Specification

### OCR Service (MVP)

**Service**: Google Cloud Vision API
- **Model**: TEXT_DETECTION feature
- **Input**: Base64 encoded images up to 10MB
- **Output**: Extracted text with confidence scores
- **Latency Target**: <2 seconds per image
- **Error Handling**: Fallback to manual text input

**Implementation**:
```typescript
interface OCRService {
  extractText(imageUri: string): Promise<{
    text: string;
    confidence: number;
    language: string;
  }>;
}

class GoogleVisionOCR implements OCRService {
  async extractText(imageUri: string) {
    const base64 = await imageToBase64(imageUri);
    const response = await visionClient.textDetection({
      image: { content: base64 }
    });
    return {
      text: response.fullTextAnnotation.text,
      confidence: response.fullTextAnnotation.confidence,
      language: 'en'
    };
  }
}
```

### Future AI Enhancements (Post-MVP)
1. **Content Classification**: Detect whiteboard vs notes vs textbook
2. **Smart Summaries**: Generate study guides from multiple images
3. **Concept Extraction**: Identify key topics and formulas
4. **Study Recommendations**: Suggest related materials

## 8. Testing Strategy

### Unit Testing
- **Framework**: Jest with React Native Testing Library
- **Coverage Target**: 70% for business logic
- **Key Areas**: Auth flows, OCR processing, message creation

```typescript
// Example test
describe('ModeToggle', () => {
  it('should switch themes when mode changes', () => {
    const { getByText } = render(<ModeToggle />);
    fireEvent.press(getByText('Social'));
    expect(useTheme().name).toBe('social');
  });
});
```

### Integration Testing
- **Focus**: Supabase operations, image upload flow
- **Tools**: Jest with MSW for API mocking
- **Priority**: Critical user journeys

### Manual Testing Checklist
- [ ] Sign up → Take study photo → See in vault
- [ ] Create group → Invite friend → Share content
- [ ] Send social snap → Verify it disappears
- [ ] Search for OCR content → Find results
- [ ] Test on iOS and Android simulators

### Performance Testing
- Camera launch time: <1 second
- Photo capture to save: <3 seconds
- OCR processing: <2 seconds
- Search results: <500ms

## 9. DevOps & Deployment Pipeline

### Development Workflow
```
main
  └── develop
        ├── feature/auth
        ├── feature/camera
        └── feature/groups
```

### Environment Setup
```bash
# Development
EXPO_PUBLIC_SUPABASE_URL=https://dev.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=dev-key
GOOGLE_VISION_API_KEY=dev-api-key

# Production
EXPO_PUBLIC_SUPABASE_URL=https://prod.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=prod-key
GOOGLE_VISION_API_KEY=prod-api-key
```

### CI/CD Pipeline (GitHub Actions)
```yaml
name: Build and Deploy
on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - run: npm install
      - run: npm test
      
  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: expo/expo-github-action@v7
      - run: eas build --platform all
      - run: eas submit --platform all
```

### Deployment Targets
1. **MVP**: Expo Go + Web preview
2. **Beta**: TestFlight (iOS) + Play Console (Android)
3. **Production**: App Store + Google Play

### Monitoring
- **Error Tracking**: Sentry integration
- **Analytics**: Basic Expo analytics
- **Logs**: Supabase logs for backend

## 10. Risk Register & Mitigations

### Technical Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| OCR accuracy poor on handwriting | High | Medium | Add manual text input option |
| Supabase rate limits hit | High | Low | Implement client-side caching |
| Camera permissions denied | Medium | Medium | Clear explanation of why needed |
| Slow image uploads | Medium | High | Compress images before upload |

### Product Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Users don't understand dual modes | High | Medium | Onboarding tutorial |
| Groups hard to discover | Medium | High | Featured groups section |
| Social features ignored | Low | Medium | Make them discoverable but not forced |

### Timeline Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| OCR integration takes too long | High | Medium | Use simple solution first |
| UI polish time underestimated | Medium | High | Focus on functionality over beauty |
| Deployment issues | High | Low | Test deployment early |

## 11. Success Metrics Alignment

### MVP Metrics (Tuesday 8 PM)
- [ ] User can complete full flow: signup → capture → save/send
- [ ] Groups functional with at least one test group
- [ ] OCR extracts text successfully 80%+ of time
- [ ] Mode toggle clearly changes behavior
- [ ] Deployed and accessible

### Week 1 Metrics
- [ ] 10+ real users testing the app
- [ ] 50+ study content items captured
- [ ] 3+ active class groups
- [ ] <3 second end-to-end capture time
- [ ] 80% of users return day 2

### Measurement Implementation
```typescript
// Track key events
analytics.track('photo_captured', {
  mode: 'study',
  has_text: true,
  processing_time: 1.8
});

analytics.track('group_created', {
  member_count: 1,
  university: 'State University'
});
```

## 12. Next Steps & Open Questions

### Immediate Next Steps (In Order)
1. Create new Expo project with TypeScript template
2. Set up Supabase project and run schema SQL
3. Configure environment variables
4. Install dependencies (Gluestack UI, expo-camera, etc.)
5. Create basic navigation structure
6. Begin with auth implementation

### Decisions Required
1. **OCR Service**: Google Vision (recommended) vs AWS Textract vs Azure
   - Decision by: Before implementing T501
   - Recommendation: Google Vision for better handwriting support

2. **Video Support**: Include in MVP or defer?
   - Decision by: Before camera implementation
   - Recommendation: Defer to post-MVP

3. **Web Support**: Full web app or just preview?
   - Decision by: Before deployment
   - Recommendation: Just preview for MVP

### Research Spikes Needed
1. Test OCR accuracy on handwritten notes (2 hours)
2. Verify Supabase storage limits for free tier (1 hour)
3. Check FERPA compliance requirements (defer to post-MVP)

### Stakeholder Approvals
- None required for MVP (building independently)
- Will need feedback from test users by Wednesday

## 13. Clarifying Questions

Based on the comprehensive planning documents provided, all major questions have been addressed. The implementation can proceed with the following confirmed decisions:

1. **Project Name**: StudySnap (not SnapConnect)
2. **Primary User**: College students
3. **Tech Stack**: React Native + Supabase + Gluestack UI
4. **Core Feature**: Dual-mode camera with OCR
5. **Viral Mechanism**: Class groups
6. **Color Schemes**: Defined for both modes
7. **Deployment**: Expo for MVP

**No outstanding questions** - the plan is ready for execution.

---

## Quick Start Commands

```bash
# 1. Create project
cd ~/Desktop
npx create-expo-app studysnap --template blank-typescript
cd studysnap

# 2. Install dependencies
npm install @supabase/supabase-js native-base
npm install expo-camera expo-media-library
npm install react-native-safe-area-context react-native-svg
npm install @react-navigation/native @react-navigation/native-stack
npm install react-native-screens react-native-gesture-handler

# 3. Set up git
git remote add origin https://github.com/[username]/StudySnap.git
git add .
git commit -m "Initial commit: StudySnap MVP"
git push -u origin main

# 4. Start development
npm start
```

---

*This plan provides a complete roadmap from zero to MVP. Follow the milestones in order, track tasks on a Kanban board, and maintain focus on the Tuesday 8 PM deadline.*