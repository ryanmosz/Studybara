<div align="center">
  
  # Studybara
  
  <img src="assets/studybara-transparent.png" alt="Studybara Logo" width="250" height="250" />
  
  ### 📸 Study notes are forever, party pics disappear 📚
  
  **A Snapchat clone with education-first features designed for college students**
  
  [![React Native](https://img.shields.io/badge/React%20Native-0.79.4-blue.svg)](https://reactnative.dev/)
  [![Expo SDK](https://img.shields.io/badge/Expo%20SDK-53-000.svg)](https://expo.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-blue.svg)](https://www.typescriptlang.org/)
  [![Supabase](https://img.shields.io/badge/Supabase-Backend-green.svg)](https://supabase.com/)
  
  ---
  
  Studybara intelligently separates academic content (preserved and searchable) from social content (ephemeral)
  
</div>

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
- [x] **Mode Toggle System** - Smooth animated toggle between Study/Social modes
  - [x] Visual mode indicators with theme integration
  - [x] Mode persistence across app restarts
  - [x] Clear visual differentiation (Study: blue, Social: vibrant)
- [x] **UI Planning & Design** - Comprehensive UI component system
  - [x] Visual elements inventory and screen architecture
  - [x] Functional UI mockup with swipeable navigation
  - [x] 20 production-ready UI components (cards, inputs, navigation, etc.)
  - [x] Theme-aware components with full TypeScript support

### 🚧 In Progress
- [ ] **Groups Feature** - Create and join class groups
- [ ] **Storage & Messaging** - Save study content, ephemeral social messages
- [ ] **OCR Processing** - Extract text from photos
- [ ] **Navigation** - Tab-based navigation system

### 📋 MVP Checklist
- [x] User authentication
- [x] Camera with capture functionality
- [x] Mode toggle (Study/Social)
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

## 📱 Try the App

**iOS Preview Build**: [Install on iOS](https://expo.dev/accounts/ryan-m-2215/projects/studysnap/builds/04772571-f020-4833-93df-3103bbcbe470)

Test credentials:
- Email: `demo@university.edu`
- Password: `DemoUser123!` 