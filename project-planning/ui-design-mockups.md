# Studybara UI Design Mockups & Visual Planning

## Design Philosophy
- **Camera-first**: Like Snapchat, the camera is the default home screen
- **Swipe navigation**: No bottom tabs - swipe left for Social, right for Classes
- **Auto-theming**: Sections automatically apply their theme (Social=Pink, Classes=Blue)
- **Mode toggle on camera only**: Determines where photos are saved
- **Minimal chrome**: Clean interface without persistent navigation elements

## Navigation Model
```
[Social Feed] ← swipe → [Camera] ← swipe → [Classes/Education]
   (Pink)                                      (Blue)
   ‹ Yellow             Mode in menu           › Light Blue
   Auto-theme          Controls destination     Auto-theme
```

## Section A: Complete Visual Elements Inventory

### Core Navigation Elements
| Element | Purpose | Implementation Options | Priority |
|---------|---------|----------------------|----------|
| Swipe Gestures | Main app navigation | Horizontal swipe between sections | MVP |
| Swipe Indicators | Show available sections | Dots or text labels at screen edges | MVP |
| Section Transitions | Smooth navigation | Parallax or slide animations | MVP |
| Pull-down gesture | Return to camera | From any screen, pull down returns home | Nice-to-have |
| Page position dots | Show current section | Three dots showing position | Nice-to-have |

### Camera Screen Elements
| Element | Purpose | Implementation Options | Priority |
|---------|---------|----------------------|----------|
| Camera Viewfinder | Show camera feed | Full screen with UI overlay | MVP |
| Capture Button | Take photo | Large circular button with mode colors | MVP |
| Navigation Chevrons | Navigate sections | Minimal colored chevrons (‹ ›) | MVP |
| Controls Menu Button | Access camera controls | Collapsible menu icon (≡) | MVP |
| Mode Toggle | Switch Study/Social | Inside controls menu | MVP |
| Flash Control | Flash settings | Inside controls menu | MVP |
| Camera Flip | Front/back camera | Inside controls menu | MVP |
| Zoom Slider | Adjust zoom | Inside controls menu | MVP |
| Camera Roll | Access gallery | Inside controls menu | MVP |

### Groups/Classes Elements
| Element | Purpose | Implementation Options | Priority |
|---------|---------|----------------------|----------|
| Groups Sidebar | List all groups | Discord-style collapsible list | MVP |
| Group Cards | Display group info | Card with name, member count, activity | MVP |
| Create Group FAB | Quick create action | Floating action button (+) | MVP |
| Join Group Input | Enter invite code | Modal with text input | MVP |
| Group Avatar | Visual identity | Generated or uploaded image | Nice-to-have |
| Active Indicator | Show current group | Highlight or badge | MVP |
| Member Count | Show group size | Small number badge | MVP |
| Notification Badge | Unread messages | Red dot with count | Future |

### Messages/Feed Elements
| Element | Purpose | Implementation Options | Priority |
|---------|---------|----------------------|----------|
| Message Cards | Display content | Image + text overlay + metadata | MVP |
| Story Rings | Social mode stories | Circular previews (Instagram-style) | MVP |
| Search Bar | Find content | Top sticky bar with icon | MVP |
| Filter Pills | Study/Social/All | Horizontal scrolling pills | MVP |
| Timestamp | When posted | Relative time (2h ago) | MVP |
| OCR Text Display | Show extracted text | Expandable text section | MVP |
| Loading Skeleton | Loading state | Animated placeholders | Nice-to-have |
| Pull to Refresh | Update content | Elastic pull with spinner | MVP |

### Profile/Settings Elements
| Element | Purpose | Implementation Options | Priority |
|---------|---------|----------------------|----------|
| Profile Header | User identity | Avatar + username + stats | MVP |
| Settings List | App preferences | Grouped list items | MVP |
| Theme Preview | Show color modes | Visual swatches | Nice-to-have |
| Logout Button | Sign out | Red text button | MVP |
| Version Info | App version | Footer text | Nice-to-have |

## Section B: Design Inspiration Analysis

### Snapchat Influences
- **Camera as home**: Open directly to camera
- **Minimal camera UI**: Controls on edges, content in center
- **Swipe navigation**: Natural gestures between sections
- **Ephemeral feel**: Light UI elements over camera

### Instagram Stories Pattern
- **Story rings**: Circular profile photos with gradient rings
- **Story grouping**: Your story + friends' stories in row
- **Ephemeral timer**: Visual countdown for content expiration
- **Full-screen viewing**: Immersive story experience
- **Quick reactions**: Swipe up to reply, tap to like

### Discord Sidebar Concepts
- **Collapsible groups**: Minimize unused sections
- **Activity indicators**: Show where new content is
- **Nested navigation**: Channels within servers
- **Quick switcher**: Jump between groups fast

## Section C: Screen-by-Screen ASCII Mockups

### 1. Camera Screen (Default Home)
```
┌─────────────────────────────────┐
│  ‹                           ›  │  <- Yellow left, Blue right chevrons
│                                 │
│                                 │
│         [CAMERA VIEW]           │  
│                                 │
│                                 │
│                                 │
│                                 │
│                                 │
│                                 │
│                                 │
│                                 │
│  [≡]                     [◉]    │  <- Controls menu, Capture button
└─────────────────────────────────┘

Collapsible Menu (when ≡ is tapped):
┌─────────────────┐
│ [Study|Social]  │  <- Mode toggle
│ ⚡ Flash: Off   │  <- Flash control
│ 🔄 Flip Camera  │  <- Camera flip
│ 🔍 Zoom: 0%     │  <- Zoom slider
│ 📷 Camera Roll  │  <- Gallery access
└─────────────────┘
```

### 2. Groups/Classes Screen (Auto-applies Blue Theme)
```
┌─────────────────────────────────┐
│ ← Camera          My Classes ➕  │  <- Swipe back, Create
├─────────────────────────────────┤
│ ┌─────────────┬───────────────┐ │
│ │ MY CLASSES  │               │ │
│ │             │  Math 101     │ │
│ │ ▼ Active    │               │ │
│ │   📚 Math   │  📸 Recent    │ │
│ │   🧪 Chem   │  [Photo]      │ │
│ │   📖 Eng    │  "Chapter 5"  │ │
│ │             │               │ │
│ │ ▼ Archived  │  📝 Study mode│ │
│ │   🎨 Art    │  2 hours ago  │ │
│ │             │               │ │
│ │             │  [Photo]      │ │
│ │ + Join      │  "Problem 3"  │ │
│ │   Class     │               │ │
│ └─────────────┴───────────────┘ │
└─────────────────────────────────┘
```

### 3. Social Feed Screen (Auto-applies Pink Theme)
```
┌─────────────────────────────────┐
│ Stories              Camera →   │  <- Swipe to camera
├─────────────────────────────────┤
│  ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐     │  <- Story rings
│  │😊│ │📚│ │🎉│ │📷│ │+│      │
│  └──┘ └──┘ └──┘ └──┘ └──┘     │
│  You  Sam  Alex  Jo   Add      │
├─────────────────────────────────┤
│ ┌─────────────────────────────┐ │
│ │      @alex • 3h left        │ │  <- Ephemeral timer
│ │ ┌───────────────────────┐   │ │
│ │ │                       │   │ │
│ │ │   [Full screen       │   │ │
│ │ │    social photo]     │   │ │
│ │ │                       │   │ │
│ │ │  "Study break! ☕"    │   │ │
│ │ │                       │   │ │
│ │ └───────────────────────┘   │ │
│ │  💬 Reply  ❤️ Like          │ │
│ └─────────────────────────────┘ │
└─────────────────────────────────┘
```

### Modal Examples

#### Create/Join Group Modal
```
┌─────────────────────────────────┐
│         ✕                       │
│      Add a Class               │
│                                │
│  ┌─────────────────────────┐   │
│  │   Create New Class      │   │
│  └─────────────────────────┘   │
│              OR                │
│  ┌─────────────────────────┐   │
│  │   Join with Code        │   │
│  └─────────────────────────┘   │
│                                │
└─────────────────────────────────┘
```

## Section D: Navigation Flow

### Primary Navigation Structure
```
                    App Launch
                        │
                ┌───────┴───────┐
                │   Auth Check   │
                └───────┬───────┘
         Logged Out ────┴──── Logged In
              │                    │
         Login/Signup          Camera (Home)
                                   │
                          ┌────────┴────────┐
                          │ Swipe Navigation │
                          └────────┬────────┘
                                   │
                ┌──────────────────┼──────────────────┐
                │                  │                  │
           Social Feed          Camera          Classes/Education
           (Swipe Right)        (Center)        (Swipe Left)
           Pink Theme        Mode Toggle        Blue Theme
```

### Navigation Methods
1. **Horizontal Swipes**: Primary navigation between main sections
2. **Vertical Gestures**: Pull down to dismiss modals
3. **Tap Actions**: Open modals, select items
4. **Edge Swipes**: Quick peek at adjacent sections
5. **Long Press**: Additional options (future)

### State Persistence
- Current mode (Study/Social) persists across app sessions
- Last section viewed is remembered
- Camera returns to last used (front/back)
- Theme automatically applies based on section

## Section E: Interaction Patterns

### Swipe Behavior
- **Threshold**: 30% of screen width to commit to navigation
- **Velocity**: Quick flicks trigger navigation regardless of distance
- **Rubber band**: Elastic effect when at navigation boundaries
- **Peek**: Partial swipe shows edge of next screen

### Theme Transitions
- **Duration**: 300ms fade between color themes
- **Elements affected**: All UI elements except camera feed
- **Trigger**: Automatic on entering section
- **Mode toggle**: Only affects photo destination, not current theme

### Photo Routing Logic
```
Camera Capture
      │
      ├─ Study Mode ON  → Save to Classes Feed
      │                   (Persistent, searchable)
      │
      └─ Social Mode ON → Save to Social Feed
                         (Ephemeral, 24 hours)
```

### Edge Cases
- **Cross-mode capture**: If user is in Social section but mode is Study, photo saves to Classes
- **Empty states**: Each section shows relevant empty state message
- **Offline mode**: Photos queue for upload when connection returns 