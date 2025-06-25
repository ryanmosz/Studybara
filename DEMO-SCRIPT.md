# StudySnap Demo Script

## 📸 Project Introduction

**"Hi everyone! I'm excited to show you StudySnap - an educational camera app that intelligently separates academic content from social content."**

StudySnap is a dual-mode camera application designed specifically for college students. It's like Snapchat, but with a twist - when you're studying, your photos are saved permanently with OCR text extraction. When you're socializing, your photos disappear after viewing, just like traditional social media.

## 🎯 Project Goals

**"Our goal is to solve a real problem that college students face every day."**

1. **Education First**: Help students capture and organize study materials effortlessly
2. **Social Integration**: Maintain the fun, ephemeral sharing students love
3. **Smart Organization**: Automatically sort content into study groups or social feeds
4. **Viral Growth**: Use class groups to create natural 20-50 person viral loops

**"The key insight is: Students already take photos of whiteboards and notes - we just make it smarter."**

## 👥 User Stories

**"Let me walk you through how different students would use StudySnap:"**

### Sarah - The Study Group Leader
*"As a study group leader, I want to capture whiteboard notes and automatically share them with my Calculus II group, so everyone has access to the study materials even if they missed the session."*

### Mike - The Visual Learner  
*"As a visual learner, I want to search through all my captured study materials by text, so I can quickly find that specific formula or concept I photographed weeks ago."*

### Emma - The Social Student
*"As a social student, I want to share fun moments with friends that disappear after viewing, so I can maintain privacy while staying connected."*

### The Key Hook
**"Join or miss the notes"** - This creates strong FOMO that drives adoption within class groups.

## 💻 Tech Stack

**"We built StudySnap using modern, production-ready technologies:"**

### Frontend
- **React Native 0.79.4** with **Expo SDK 53** - Cross-platform mobile development
- **TypeScript 5.8.3** - Type safety and better developer experience
- **Gluestack UI** - Beautiful, themeable UI components

### Backend
- **Supabase** - All-in-one backend solution providing:
  - PostgreSQL database with Row Level Security
  - Authentication system
  - Real-time subscriptions
  - File storage for photos/videos

### AI/ML
- **Google Vision API** - OCR text extraction from study materials (planned)

### Development Tools
- **EAS Build** - Professional build and deployment pipeline
- **AsyncStorage** - Local data persistence
- **GitHub** - Version control and collaboration

## ✅ Currently Working Features

**"Let me show you what we've built so far:"**

### 1. 🔐 Authentication System
- **Email/Password Login**: Secure user authentication
- **Account Creation**: New user registration with profile setup
- **Demo User Access**: One-click demo login for testing
- **Session Persistence**: Stay logged in between app launches

*[Demo: Show login screen with "Study hard. Have fun 🎉" tagline]*

### 2. 🎨 Dynamic Theme System
- **Study Mode**: Clean, professional blue theme (#003459)
  - Light background for better readability
  - Perfect for academic content
  
- **Social Mode**: Vibrant pink/dark theme (#FF206E)
  - Dark background for social vibes
  - Eye-catching colors for fun content

- **Instant Switching**: Tap to toggle between modes
- **Persistence**: Your mode preference is remembered

*[Demo: Toggle between Study and Social modes to show theme changes]*

### 3. 📱 Professional UI/UX
- **Custom Branding**: Playful tagline with theme-colored text
- **Smooth Animations**: Professional transitions between screens
- **Responsive Design**: Optimized for all iOS devices
- **Loading States**: Visual feedback during operations

### 4. 🏗️ Infrastructure Ready
- **Database Schema**: Tables for users, groups, messages, and more
- **Storage Buckets**: Ready for photo/video uploads
- **Real-time Capabilities**: Foundation for live features
- **Security**: Row Level Security policies in place

## 🚀 What's Next

**"While these features form our foundation, here's what's coming:"**

1. **Camera Module**: Dual-mode camera with capture button
2. **Class Groups**: Create and join study groups with invite codes
3. **OCR Processing**: Extract text from study photos
4. **Ephemeral Messaging**: Disappearing social content
5. **Search Functionality**: Find notes by text content

## 📊 Key Differentiators

**"What makes StudySnap special?"**

1. **Education-First Design**: Not competing with Snapchat on social - we're the study tool that happens to be fun
2. **Natural Viral Loops**: Every class creates a 20-50 person group
3. **Real Value Proposition**: "Never miss important notes again"
4. **Mode Separation**: Clear context switching between studying and socializing

## 💡 The Vision

**"Imagine never having to worry about missing that crucial formula on the whiteboard. Imagine having all your study materials searchable and organized by class. That's StudySnap - where studying meets social, intelligently."**

---

### Demo Flow Summary:
1. Show login screen with themed tagline
2. Demonstrate login (use demo account)
3. Show theme switching on main screen
4. Explain the architecture and what's built
5. Discuss the vision and next steps

**Time: 5-7 minutes** 