# StudySnap 📸📚

A Snapchat clone with education-first features designed for college students. StudySnap intelligently separates academic content (preserved and searchable) from social content (ephemeral).

> **"Study notes are forever, party pics disappear."**

## 🎯 Project Goals

- **Transform Academic Collaboration**: Make it effortless for students to capture, organize, and share study materials
- **Preserve What Matters**: Automatically save and organize academic content while keeping social moments ephemeral
- **Leverage Familiar UX**: Use Snapchat-like interface patterns students already know and love
- **Build Study Communities**: Create class-specific groups where knowledge sharing thrives

## ✨ Core Features

### 📷 Dual-Mode Camera System
- **Study Mode** (Blue theme): Content saved permanently with OCR processing
- **Social Mode** (Dark/vibrant theme): Content disappears after viewing
- Smart detection suggests appropriate mode based on content

### 👥 Class Groups & Study Vault
- Create/join class-specific groups (target: 20-50 students per class)
- Shared vault for all study materials
- Simple invite codes for viral growth
- Organized by class and searchable

### 🔍 OCR & Smart Processing
- Automatic text extraction from whiteboards, notes, and textbooks
- Full-text search across all saved materials
- Auto-categorization and tagging
- Future: AI-powered summarization

### 👻 Ephemeral Social Features
- Disappearing photos, videos, and messages
- Friend system for social sharing
- View tracking
- Familiar Snapchat-style experience

### 📅 Study Sessions (Coming Soon)
- Coordinate real-world study meetups
- Schedule and join group sessions
- Location-based discovery

## 🚀 Development Status

### ✅ Completed
- [x] **Authentication System** - Secure login/signup with Supabase
- [x] **Theme System** - Dual-mode color themes (Study/Social)
- [x] **Camera Module** - Full camera functionality with permissions
  - [x] Camera permissions & media library permissions
  - [x] Photo capture with iOS-style button
  - [x] Photo preview with retake/confirm
  - [x] Save photos to device gallery

### 🚧 In Progress
- [ ] **Mode Toggle System** - Switch between Study/Social modes
- [ ] **Groups Feature** - Create and join class groups
- [ ] **Storage & Messaging** - Save study content, ephemeral social messages
- [ ] **OCR Processing** - Extract text from photos
- [ ] **Navigation** - Tab-based navigation system

### 📋 MVP Checklist
- [x] User authentication
- [x] Camera with capture functionality
- [ ] Mode toggle (Study/Social)
- [ ] Basic group creation/joining
- [ ] Content persistence based on mode
- [ ] OCR text extraction
- [ ] Search functionality

## 🛠 Tech Stack

- **Frontend**: React Native 0.79.4 + Expo SDK 53
- **UI Components**: Gluestack UI
- **Backend**: Supabase (Auth, Database, Storage)
- **Language**: TypeScript
- **OCR**: Google Vision API (planned)
- **State Management**: React Context + Hooks

## 🏃‍♂️ Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Create `.env.local` with your Supabase credentials:
   ```
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   ```

3. **Start development server:**
   ```bash
   npm start
   ```

4. **Run on iOS Simulator:**
   Press `i` in the terminal or run `npm run ios`

## 📱 Testing

**Demo Account:**
- Email: `demo@studysnap.app`
- Password: `demo123456`

## 🎨 Design

- **Study Mode**: Blue palette (#00171F, #003459, #007EA7, #64B5F6)
- **Social Mode**: Dark/vibrant (#0C0F0A, #FF206E, #FFFC00, #41EAD4)
- **Navigation**: Snapchat-style swipe gestures
- **Typography**: System fonts (SF Pro on iOS)

## 🚦 Project Status

Currently building MVP for college students. Target launch with core features operational, focusing on the education-first approach that sets StudySnap apart from traditional social platforms.

---

Built with ❤️ for students who need their study notes forever 