# StudySnap Product Requirements Document (PRD)

## Executive Summary

StudySnap is a Snapchat clone with education-first features designed for college students. Unlike traditional social platforms that treat all content equally, StudySnap intelligently separates academic content (which is preserved and searchable) from social content (which disappears). The core innovation is a dual-mode camera system that automatically detects and processes study materials using OCR, organizing them into class-specific groups where students collaborate and share knowledge.

## Product Vision

**Mission**: Transform how college students capture, organize, and share academic content while maintaining the fun, ephemeral nature of social interactions.

**Vision**: Become the primary platform for academic collaboration among college students, where "study notes are forever, party pics disappear."

## Target Audience

### Primary User: Study Life Students
- **Demographics**: College undergraduates aged 18-24
- **Pain Points**:
  - Valuable study content disappears on current platforms
  - No easy way to organize and search academic materials
  - Difficulty coordinating study groups
  - Screenshots cluttering camera rolls

### User Personas
1. **Sarah the Organized**: Pre-med student who photographs every whiteboard
2. **Mike the Procrastinator**: Relies on classmates' notes when he misses class
3. **Emma the Social Butterfly**: Wants to stay connected while studying

## Core Features

### 1. Dual-Mode Camera System
- **Study Mode**: Content saved permanently to group vault with OCR processing
- **Social Mode**: Content disappears after viewing (Snapchat-style)
- **Smart Detection**: Automatically suggests mode based on content
- **Unified Interface**: Same UI for both modes, different persistence rules

### 2. Class Groups & Study Vault
- **Group Creation**: Students create/join class-specific groups
- **Shared Vault**: All study content automatically organized and searchable
- **Invite System**: Simple codes/QR for easy joining
- **Viral Mechanism**: 20-50 person groups per class

### 3. OCR & Smart Processing
- **Automatic Text Extraction**: From whiteboards, notes, textbooks
- **Searchable Content**: Full-text search across all materials
- **Content Tagging**: Auto-categorization by type
- **AI Enhancement**: Future synthesis and summarization

### 4. Ephemeral Social Features
- **Disappearing Messages**: Photos, videos, text that vanish
- **Friend System**: Add/remove friends for social sharing
- **View Tracking**: See who viewed your content
- **Familiar UX**: Snapchat-like experience

### 5. Study Sessions (Post-MVP)
- **Real-World Meetups**: Coordinate in-person study groups
- **Time/Location Planning**: Schedule and join sessions
- **Persistent Until Past**: Unlike other content, stays visible

## Success Metrics

### MVP Success (Tuesday 8 PM)
- Working authentication system
- Camera with mode toggle functional
- Basic OCR processing implemented
- Groups can be created/joined
- Content properly saved or deleted based on mode

### Week 1 Success
- 50+ active users
- 100+ study materials captured
- 5+ active class groups
- <3 second response times
- 80% retention rate

### Long-term Success
- 10,000+ MAU within 6 months
- 50% of users in 3+ groups
- Average 5 study captures per user per week
- Expansion to 10+ universities

## Technical Specifications

### Frontend
- **Framework**: React Native with Expo SDK 50
- **Language**: TypeScript
- **UI Library**: NativeBase v3
- **State Management**: React Context/Hooks

### Backend
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage
- **Real-time**: Supabase Realtime subscriptions

### AI/ML Services
- **OCR**: Initially using cloud OCR API (Google Vision/AWS Textract)
- **Future**: Custom models for better academic content recognition

### Infrastructure
- **Deployment**: Expo EAS for mobile, Vercel/Netlify for web preview
- **Monitoring**: Sentry for error tracking
- **Analytics**: Basic usage tracking

## Design Specifications

### Visual Design
- **Study Mode Colors**: Blue palette (#FFFFFF, #00171F, #003459, #007EA7, #00A8E8)
- **Social Mode Colors**: Dark/vibrant (#0C0F0A, #FF206E, #FBFF12, #41EAD4, #FFFFFF)
- **Navigation**: Snapchat-style swipe navigation
- **Typography**: System fonts (SF Pro/Roboto)

### User Experience Principles
1. **Mode Clarity**: Always clear which mode is active
2. **Familiar Patterns**: Leverage Snapchat UX knowledge
3. **Performance First**: Sub-3 second response times
4. **Education Focus**: Study features prominent, social secondary

## Constraints & Requirements

### Technical Constraints
- Must work on iOS and Android
- Offline capability for viewing saved content
- Real-time sync across devices
- Handle images up to 10MB

### Business Constraints
- MVP due Tuesday 8 PM CT
- Must be publicly deployable
- Free tier sustainable for initial growth
- FERPA compliance considerations

### Security & Privacy
- End-to-end encryption for social messages
- Group content only visible to members
- Clear data retention policies
- GDPR compliance ready

## Release Strategy

### MVP (Tuesday)
- Core features only
- Limited to web preview + Expo Go
- Focus on demonstrating concept

### Beta (End of Week)
- Deployed to app stores (TestFlight)
- Onboard first 100 users
- Gather feedback on core loop

### Version 1.0 (Month 2)
- Polish based on feedback
- Add advanced features
- Marketing push at target university

## Risks & Mitigations

### Technical Risks
1. **OCR Accuracy**: Mitigate with manual correction options
2. **Scale Issues**: Start with single university, grow gradually
3. **Real-time Sync**: Use polling fallback if websockets fail

### Product Risks
1. **Adoption Friction**: Make it work exactly like Snapchat for social
2. **Network Effects**: Seed with one popular class
3. **Competition**: Move fast, focus on education niche

## Open Questions

1. Which OCR service to use for MVP? (Google Vision vs AWS Textract)
2. How to handle video content in study mode?
3. Should we add campus verification?
4. Monetization strategy post-growth?

---

*Last Updated: January 19, 2025*
*Status: Ready for Implementation*