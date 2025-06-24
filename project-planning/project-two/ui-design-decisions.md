# UI/UX Design Decisions

## 🎯 Design Philosophy
Balance familiarity (Snapchat-like) with our unique education-first features.

## 🎨 Design System Options

### Option 1: Snapchat Clone UI ⭐ RECOMMENDED
**Approach**: Follow Snapchat's design patterns closely
- **Pros**: 
  - Users instantly know how to use it
  - Proven UX patterns
  - Faster to implement (copy what works)
- **Cons**: 
  - Less differentiation
  - May feel like a knockoff
- **Key Elements**:
  - Yellow accent color → Change to blue for education
  - Bottom navigation with camera centered
  - Swipe between screens
  - Ghost mascot → Book/graduation cap mascot

### Option 2: Custom Education-First UI
**Approach**: Design from scratch with education as primary use case
- **Pros**: 
  - Clear differentiation
  - Optimized for our use cases
  - Unique brand identity
- **Cons**: 
  - Learning curve for users
  - More design decisions needed
  - Risk of poor UX choices

### Option 3: Hybrid Approach ⭐⭐
**Approach**: Snapchat structure with education-focused modifications
- **Pros**: 
  - Familiar yet distinctive
  - Best of both worlds
  - Clear mode separation
- **Cons**: 
  - Requires careful balance
  - Some custom design work

## 📱 Core UI Decisions Needed

### 1. Navigation Pattern
- **Option A**: Bottom tabs (traditional)
  ```
  [Camera] [Groups] [Friends] [Vault] [Profile]
  ```
- **Option B**: Swipe navigation (Snapchat-style) ⭐
  ```
  Friends ← Camera → Groups
            ↓
          Vault
  ```
- **Option C**: Mode-based navigation
  ```
  Study Mode: [Camera] [Groups] [Vault]
  Social Mode: [Camera] [Friends] [Stories]
  ```

### 2. Camera Screen Layout
```
┌─────────────────────┐
│   [Study|Social]    │ ← Mode toggle
│                     │
│                     │
│    Camera View      │
│                     │
│                     │
├─────────────────────┤
│ [Gallery] [⚪] [Effects] │
└─────────────────────┘
```

### 3. Color Scheme

#### Study Mode 📚
- **White**: #FFFFFF (Background/Light)
- **Very Dark Blue**: #00171F (Text/Dark backgrounds)
- **Dark Blue**: #003459 (Headers/Primary buttons)
- **Medium Blue**: #007EA7 (Active states/Links)
- **Bright Blue**: #00A8E8 (Accents/Highlights)

#### Social Mode 🎉
- **Very Dark**: #0C0F0A (Background/Dark mode)
- **Hot Pink**: #FF206E (Primary actions/Buttons)
- **Bright Yellow**: #FBFF12 (Highlights/Notifications)
- **Cyan**: #41EAD4 (Secondary actions/Links)
- **White**: #FFFFFF (Text on dark)

#### Complementary Colors (Both Modes)
- **Success**: #10B981 (Green - works with both palettes)
- **Error**: #EF4444 (Red - universal warning)
- **Warning**: #F59E0B (Orange - stands out in both)
- **Neutral Gray**: #6B7280 (Disabled states)

### 4. Typography
- **Font**: System default (SF Pro on iOS, Roboto on Android)
- **Sizes**: 
  - Heading: 24-32px
  - Body: 16px
  - Caption: 14px
  - Small: 12px

### 5. Component Library
- **NativeBase** ⭐ - Good component coverage, customizable
- **React Native Elements** - Popular, well-documented
- **Tamagui** - Modern, performant
- **Custom** - More control, more work

## 🎯 Key UI Elements

### Mode Toggle
```jsx
<ModeToggle>
  <Option active={mode === 'study'}>
    📚 Study
  </Option>
  <Option active={mode === 'social'}>
    🎉 Social
  </Option>
</ModeToggle>
```

### Message Card (Dual Use)
```jsx
<MessageCard mode={mode}>
  <Thumbnail />
  <Content>
    {mode === 'study' && <OCRBadge />}
    <Text>{preview}</Text>
    <Metadata>
      {mode === 'study' ? contributor : sender}
      {mode === 'study' ? permanent : expiresIn}
    </Metadata>
  </Content>
</MessageCard>
```

### Quick Actions
- **Study Mode**: OCR, Tag, Save to Vault
- **Social Mode**: Send, Add Text, Timer

## 🚀 Implementation Approach

### Phase 1: Core Screens (Tonight)
1. Splash/Launch screen
2. Auth screens (Login/Signup)
3. Camera screen with mode toggle
4. Basic navigation

### Phase 2: Feature Screens (Tomorrow)
1. Groups list/detail
2. Friends list
3. Vault/Gallery
4. Settings/Profile

### Phase 3: Polish (Tuesday)
1. Animations/transitions
2. Loading states
3. Error states
4. Empty states

## 📐 Responsive Considerations
- Design for standard phone sizes first
- Test on iPhone 12/13/14 sizes
- Android: Test on Pixel size
- Tablet support: Not for MVP

## ✨ Micro-interactions
- Mode toggle: Smooth slide animation
- Capture button: Press and hold feedback
- Message send: Whoosh animation
- OCR processing: Shimmer effect

## 🎯 Decision: Snapchat-Inspired with Mode Differentiation

**LOCKED DECISION**: Snapchat-style UI with color mode differentiation
- **Navigation**: Swipe navigation (Snapchat-style)
- **Study Mode**: Blue gradient palette (#FFFFFF → #00A8E8)
- **Social Mode**: Dark with vibrant accents (#0C0F0A base)
- **Component Library**: NativeBase for rapid development
- **Key Differentiator**: Color schemes clearly separate modes

### Visual Identity
- **Study Mode**: Clean, professional, blue-themed
- **Social Mode**: Dark, vibrant, pink/yellow accents
- **Mode Toggle**: Prominent, always visible
- **Capture Button**: Changes color based on mode

### Quick Implementation Notes
```jsx
// Theme configuration
const studyTheme = {
  colors: {
    background: '#FFFFFF',
    text: '#00171F',
    primary: '#003459',
    secondary: '#007EA7',
    accent: '#00A8E8'
  }
};

const socialTheme = {
  colors: {
    background: '#0C0F0A',
    text: '#FFFFFF',
    primary: '#FF206E',
    secondary: '#41EAD4',
    accent: '#FBFF12'
  }
};
```

This approach gives us Snapchat's proven UX patterns while our dual color schemes make it clear this is something more than just another Snapchat clone.

---

*Ready to implement? Next step: Set up the development environment.* 