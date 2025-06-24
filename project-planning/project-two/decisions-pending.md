# SnapConnect - Pending Decisions Tracker

## 🔴 Critical Decisions (Must decide by Tuesday 8 PM)

### 1. Primary User Type Selection ✅ DECIDED
**Decision:** Study Life Students (College)
**Rationale:** 
- Clear pain point (lost study materials)
- Natural viral mechanics through Class Groups
- Perfect RAG showcase (OCR, search, synthesis)
- Defensible niche Snapchat won't enter

**Key Features:**
- Class Groups for shared study materials
- Smart content separation (study vs social)
- OCR and searchable study vault
- See: college-student-opportunity.md & class-groups-feature.md

**Sub-decision:** Which campus to launch at (your own?)

### 2. Primary User Story Selection ✅ DECIDED
**Decision:** Smart Study Vault with Class Groups
**User Story:** "As a college student in a class group, I want our collective study materials automatically organized and searchable so we all benefit from everyone's note-taking"

**Why This Story:**
- Combines individual value (OCR) with network effects (groups)
- Clear RAG demonstration (OCR → categorize → search → synthesize)
- Natural viral loop built in
- MVP feasible with basic OCR + search

**Implementation Priority:**
1. Basic OCR and content detection
2. Class group creation/joining 
3. Shared searchable vault
4. AI synthesis (Phase 2)

## 🟡 Technical Decisions (Already Made or In Progress)

### 3. Backend Stack ✅ DECIDED
**Decision:** Supabase
**Rationale:** User has experience, faster to MVP

### 4. RAG Infrastructure
**Decision needed by:** Wednesday (Phase 2 start)
**Options:**
- **LLM Provider:** OpenAI GPT-4 (recommended) vs Anthropic Claude vs Google Gemini
- **Vector Database:** 
  - Supabase pgvector (integrated with our stack)
  - Pinecone (specialized vector DB)
  - Weaviate (open source option)
- **RAG Processing Location:**
  - Supabase Edge Functions
  - Separate backend service

### 5. Real-time Features Implementation
**Decision needed by:** Tuesday afternoon
**Options:**
- Supabase Realtime (already in our stack)
- WebSockets custom implementation
- Polling (simpler but less efficient)

## 🟢 UI/UX Decisions

### 6. Design System
**Decision needed by:** Tuesday morning
**Options:**
- Follow Snapchat's design closely (familiar to users)
- Create unique design identity (differentiation)
- Hybrid approach (Snapchat-inspired but unique)

### 7. Camera Features for MVP
**Decision needed by:** Tuesday morning
**Options:**
- Basic photo capture only
- Photo + simple filters
- Photo + text overlay
- Include video recording (more complex)

### 8. Navigation Pattern
**Decision needed by:** Tuesday morning
**Options:**
- Tab-based (traditional)
- Swipe-based (like Snapchat)
- Hybrid approach

## 🔵 Deployment & Infrastructure

### 9. Deployment Platform
**Decision needed by:** Thursday
**Options:**
- Vercel (great for Next.js if we add web)
- Netlify
- Expo EAS Build + Web hosting
- Direct to app stores only (no web)

### 10. Authentication Scope for MVP
**Decision needed by:** Tuesday morning
**Must haves:**
- Email/password signup
**Nice to haves:**
- Social login (Google/Apple)
- Phone number verification
- Username system

### 11. Project Structure from new-project-setup ✅ DECIDED
**Decision:** AI-First Code Principles adopted
**Implemented:**
- ✅ 500-line file limit
- ✅ JSDoc/TSDoc for all functions
- ✅ Functional programming patterns
- ✅ Modular architecture
- ✅ Created ai-first-coding-standards.md

**Still pending:**
- Cursor rules system (.cursor/rules/) - create before coding
- Phased development docs - optional

## 📊 Decision Priority Matrix

| Priority | Decision | Deadline | Blocks | Status |
|----------|----------|----------|---------|---------|
| 1 | User Type & Niche | Before coding | Everything | ✅ Study Life Students |
| 2 | Primary User Story | Before coding | MVP focus | ✅ Class Groups + Study Vault |
| 3 | Camera Features | Now | Core functionality | ✅ Photo only, Study/Social modes |
| 4 | Design System | Now | UI development | ✅ Snapchat-style + dual color themes |
| 5 | MVP Feature Scope | Now | What to build | ✅ FINALIZED - see user-stories-final.md |
| 6 | Data Model | Now | Database design | ✅ COMPLETE - see data-model-design.md |
| 7 | Auth Scope | Tue AM | User system | 🟡 Basic decided |
| 8 | Real-time | Tue PM | Group features | 🟡 For notifications |
| 9 | RAG Stack | Wed | Phase 2 | 🟢 Can wait |
| 10 | Deployment | Thu | Going live | 🟢 Can wait |

## 📝 Notes
- User type selection is THE critical decision - everything else flows from this
- **NEW STRATEGY**: Focus on ONE perfect user story first, not all 6 (see success-metrics.md)
- MVP decisions should favor speed over perfection
- RAG decisions can wait until Phase 2 but need research time
- Keep deployment simple for MVP, can enhance later
- Remember: One exceptional feature > Six mediocre features

Last updated: January 19, 2025, 3:45 PM CT 