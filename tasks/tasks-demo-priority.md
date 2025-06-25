# StudySnap Demo Priority Task List

## 🎯 **DEMO GOAL**: UI-Complete App with Test User Access
**Target**: Have functional UI demo ready for check-in review later today
**Strategy**: Visual completeness over backend functionality, test user bypass for full app access

---

## **PHASE 1: Essential Setup (Complete First)**
*Estimated Time: 1 hour*

### ✅ T101 - Configure Development Environment (COMPLETE ALL)
- [x] **T101.1** Configure Cursor documentation sources (5 min)
- [x] **T101.2** Test Cursor docs configuration (2 min)

### ✅ T102 - Minimal Backend Setup (ESSENTIAL ONLY)
- [x] **T102.1** Create Supabase project (10 min)
- [x] **T102.2** Run database schema setup (5 min)
- [x] **T102.3** Configure Supabase storage buckets (3 min)
- [x] **T102.4** Test database connection ✅ (Completed anyway!)

### ✅ T103 - MCP Integration (QUICK SETUP)
- [x] **T103.1** Create personal access token (2 min)
- [x] **T103.2** Set up mcp.json configuration (3 min)
- [x] **T103.3** Test MCP database access ✅ (Completed anyway!)

### ✅ T104 - Initialize Project Structure (COMPLETE ALL) ✅
- [x] **T104.1** Create GitHub repository (3 min)
- [x] **T104.2** Create React Native project (5 min)
- [x] **T104.3** Install core dependencies (5 min)
- [x] **T104.4** Set up environment variables (3 min)
- [x] **T104.5** Configure project structure (5 min)
- [x] **T104.6** Test initial project setup (3 min)

---

## **PHASE 2: Demo-Ready Authentication (Test User Focus)**
*Estimated Time: 40 minutes*

### 🔥 T201 - Authentication with Test User Bypass (MODIFIED)
- [x] **T201.1** Create Supabase auth client (10 min)
- [x] **T201.2** Build login screen with TEST USER BUTTON (25 min)
  ```typescript
  // This task now includes test user functionality as updated in detailed list
  const handleTestUserLogin = () => {
    setUser({
      id: '2f0cb6d5-3a5d-4835-bbf6-8e95813ddb5b',
      email: 'demo@university.edu',
      username: 'DemoStudent'
    });
    navigation.navigate('MainTabs');
  };
  ```
- [x] **T201.3** Build signup screen (UI only, non-functional) (5 min)
- [ ] ~~T201.4-T201.6~~ → **DEFER TO POST-DEMO**

---

## **PHASE 3: Visual Theme System (Demo Impact)**
*Estimated Time: 30 minutes*

### 🎨 T202 - Theme System (COMPLETE ALL - HIGH VISUAL IMPACT)
- [x] **T202.1** Define color themes for Study/Social modes (10 min)
- [ ] **T202.2** Create theme context provider (10 min)
- [ ] **T202.3** Implement theme switching logic (5 min)
- [ ] **T202.4** Test theme system (5 min)

---

## **PHASE 4: Camera UI (Visual Demo)**
*Estimated Time: 45 minutes*

### 📸 T301 - Camera Module (UI FOCUS)
- [ ] **T301.1** Set up expo-camera permissions (10 min)
- [ ] **T301.2** Create camera view with MOCK preview (15 min)
  ```typescript
  // For demo - use colored placeholder instead of real camera
  const MockCameraPreview = () => (
    <View style={{backgroundColor: theme.primary, flex: 1}}>
      <Text>Camera Preview - {mode} Mode</Text>
    </View>
  );
  ```
- [ ] **T301.3** Implement photo capture (mock capture, no upload) (10 min)
- [ ] ~~T301.4-T301.5~~ → **DEFER TO POST-DEMO**

### 🔄 T302 - Mode Toggle (COMPLETE ALL - KEY FEATURE)
- [ ] **T302.1** Create mode toggle UI component (10 min)
- [ ] **T302.2** Add visual mode indicators (5 min)
- [ ] **T302.3** Connect mode to theme system (5 min)
- [ ] **T302.4** Test mode switching (quick check)

---

## **PHASE 5: Groups UI (Mock Data Demo)**
*Estimated Time: 40 minutes*

### 👥 T401 - Groups Feature (UI WITH MOCK DATA)
- [ ] **T401.1** Create groups list with MOCK DATA (15 min)
  ```typescript
  const mockGroups = [
    {id: '1', name: 'Calculus II', course_code: 'MATH 220', member_count: 23},
    {id: '2', name: 'Physics Lab', course_code: 'PHYS 150', member_count: 15},
    {id: '3', name: 'Computer Science', course_code: 'CS 101', member_count: 45}
  ];
  ```
- [ ] **T401.2** Create group creation UI (form only, no backend) (15 min)
- [ ] **T401.3** Build join group UI (form only, no backend) (10 min)
- [ ] ~~T401.4-T401.5~~ → **DEFER TO POST-DEMO**

---

## **PHASE 6: Basic Message Display (Mock Content)**
*Estimated Time: 25 minutes*

### 💬 T501 - Message Display (MOCK DATA ONLY)
- [ ] **T501.5** Create message display with MOCK CONTENT (25 min)
  ```typescript
  const mockStudyMessages = [
    {
      id: '1',
      content_type: 'photo',
      ocr_text: 'Derivative of x² = 2x\nChain rule formula...',
      sender_name: 'Alex Chen',
      created_at: '2025-01-19T10:30:00Z'
    }
  ];
  ```
- [ ] ~~T501.1-T501.4, T501.6~~ → **DEFER TO POST-DEMO**

---

## **PHASE 7: Navigation and Polish (Complete App Feel)**
*Estimated Time: 30 minutes*

### 🧭 T701 - Navigation (PRIORITIZED FOR DEMO)
- [ ] **T701.1** Implement tab navigation (20 min)
  - Camera (center)
  - Groups (left)
  - Friends (right)
  - Profile (far right)
- [ ] **T701.4** Add basic UI polish (10 min)
  - Smooth transitions
  - Loading states
  - Touch feedback

---

## **TOTAL ESTIMATED TIME: ~4 HOURS**

---

## **Demo Script for Check-in:**
1. **"Login as Test User"** → Bypass auth, show main app
2. **Toggle Study/Social modes** → Theme changes dramatically
3. **Camera screen** → Mode toggle, mock capture
4. **Groups screen** → Shows realistic class groups
5. **Group details** → Mock member lists, invite codes
6. **Study vault** → Mock OCR content from "captured" photos
7. **Navigation** → All tabs work smoothly

---

## **What Gets Deferred (Post-Demo):**
- Real Supabase authentication (T201.4-T201.6)
- Actual camera functionality (T301.4-T301.5)
- File upload and storage (T501.1-T501.4, T501.6)
- OCR processing (T601.1-T601.5)
- Real-time messaging (T701.2-T701.3)
- Database integration for groups (T401.4-T401.5)
- Error handling and testing (T701.2, T701.5)
- Deployment (T801.1-T801.5)

---

## **Key Mock Data to Prepare:**
```typescript
// Add these to relevant components for demo
const mockUser = {
  id: 'test-user-123',
  email: 'demo@studysnap.app',
  username: 'DemoStudent',
  display_name: 'Demo Student'
};

const mockGroups = [
  {id: '1', name: 'Calculus II', course_code: 'MATH 220', member_count: 23},
  {id: '2', name: 'Physics Lab', course_code: 'PHYS 150', member_count: 15},
  {id: '3', name: 'Computer Science', course_code: 'CS 101', member_count: 45}
];

const mockStudyMessages = [
  {
    id: '1',
    ocr_text: 'Integration by parts: ∫u dv = uv - ∫v du',
    sender_name: 'Study Buddy',
    created_at: '2025-01-19T14:15:00Z'
  },
  {
    id: '2',
    ocr_text: 'Newton\'s Second Law: F = ma',
    sender_name: 'Physics Partner',
    created_at: '2025-01-19T13:30:00Z'
  }
];
```

---

## **Success Criteria for Demo:**
- [ ] App launches without errors
- [ ] Test user login works instantly
- [ ] All 4 tabs are accessible and themed
- [ ] Study/Social mode toggle changes entire app theme
- [ ] Camera screen shows mode-appropriate UI
- [ ] Groups screen shows realistic class data
- [ ] Study vault shows mock OCR content
- [ ] Navigation feels smooth and complete

---

## **After Demo - Return to Main Task Lists:**
Once this priority list is complete, return to `tasks-studysnap-mvp.md` and `tasks-studysnap-mvp-detailed.md` to complete the remaining tasks. The tasks completed here will already be checked off in the main lists.

**This gives you a complete-looking StudySnap app that demonstrates all core concepts while being achievable in a single work session before your review.**