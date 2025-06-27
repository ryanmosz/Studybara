# Studybara UI Design Mockups & Visual Planning

## Design Philosophy
- **Camera-first**: Like Snapchat, the camera is the default home screen
- **Bottom navigation**: Instagram-style tab bar for main sections
- **Mode distinction**: Clear visual difference between Study (purple) and Social (orange) modes
- **Groups sidebar**: Discord-inspired navigation within the Classes section

## Section A: Complete Visual Elements Inventory

### Core Navigation Elements
| Element | Purpose | Implementation Options | Priority |
|---------|---------|----------------------|----------|
| Bottom Tab Bar | Main app navigation | Fixed bottom bar with 4-5 icons | MVP |
| Tab Icons | Visual navigation | Camera, Groups, Messages, Profile | MVP |
| Active Tab Indicator | Show current section | Color highlight, underline, or fill | MVP |
| Back Button | Navigate backwards | Top-left arrow or swipe gesture | MVP |
| Modal Close Button | Exit overlays | X button or swipe down | MVP |

### Camera Screen Elements
| Element | Purpose | Implementation Options | Priority |
|---------|---------|----------------------|----------|
| Camera Viewfinder | Show camera feed | Full screen with UI overlay | MVP |
| Capture Button | Take photo | Large circular button (Snapchat-style) | MVP |
| Mode Toggle | Switch Study/Social | Sliding toggle or tap button | MVP |
| Mode Indicator | Show current mode | Color theme + text label | MVP |
| Flash Toggle | Control flash | Icon button with states | MVP |
| Camera Flip | Front/back camera | Icon button | MVP |
| Recent Thumbnail | Quick access to last photo | Small preview in corner | Nice-to-have |
| Timer Option | Delayed capture | 3/10 second options | Future |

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

### Instagram Bottom Bar Pattern
- **5 persistent tabs**: Home, Search, Create(+), Reels, Profile
- **Center prominence**: Create button slightly larger
- **No text labels**: Icons only for cleaner look
- **Haptic feedback**: Subtle vibration on tap

### Discord Sidebar Concepts
- **Collapsible groups**: Minimize unused sections
- **Activity indicators**: Show where new content is
- **Nested navigation**: Channels within servers
- **Quick switcher**: Jump between groups fast

## Section C: Screen-by-Screen ASCII Mockups

### 1. Camera Screen (Default Home)
```
┌─────────────────────────────────┐
│  ┌─┐                       ⚡ 🔄 │  <- Flash, Flip
│  └─┘                            │
│                                 │
│                                 │
│         [CAMERA VIEW]           │  
│                                 │
│    "Point at your notes!"      │  <- Helper text
│                                 │
│                                 │
│        ╭─────────────╮          │
│        │   STUDY  ●  │          │  <- Mode Toggle
│        ╰─────────────╯          │
│                                 │
│           ┌─────┐               │
│           │  ◉  │               │  <- Capture Button
│           └─────┘               │
│  ┌──┐                           │
│  │▪️│                           │  <- Recent photo
│  └──┘                           │
├─────────────────────────────────┤
│  📷    👥    💬    👤           │  <- Tab Bar
│  ───                            │
└─────────────────────────────────┘
```

### 2. Groups/Classes Screen (Discord-inspired)
```
┌─────────────────────────────────┐
│ Classes               🔍    ➕  │  <- Search, Create
├─────────────────────────────────┤
│ ┌─────────────┬───────────────┐ │
│ │ MY CLASSES  │               │ │
│ │             │  Math 101     │ │
│ │ ▼ Active    │               │ │
│ │   📚 Math   │  📸 Recent    │ │
│ │   🧪 Chem   │  [Photo]      │ │
│ │   📖 Eng    │  "Chapter 5"  │ │
│ │             │               │ │
│ │ ▼ Archived  │  📝 2 hours   │ │
│ │   🎨 Art    │  ago          │ │
│ │             │               │ │
│ │             │  [Photo]      │ │
│ │ + Join      │  "Problem 3"  │ │
│ │   Class     │               │ │
│ └─────────────┴───────────────┘ │
├─────────────────────────────────┤
│  📷    👥    💬    👤           │
│        ───                      │
└─────────────────────────────────┘
```

### 3. Messages/Feed Screen (Study Mode)
```
┌─────────────────────────────────┐
│ Messages          🔍      ⚙️    │
├─────────────────────────────────┤
│ [Study] [Social] [All]          │  <- Filter Pills
├─────────────────────────────────┤
│ ┌─────────────────────────────┐ │
│ │ Math 101 • 2h ago           │ │
│ │ ┌───────────────┐           │ │
│ │ │               │ OCR:      │ │
│ │ │  [Photo of    │ "Find the │ │
│ │ │   notes]      │ derivative│ │
│ │ │               │ of..."    │ │
│ │ └───────────────┘           │ │
│ └─────────────────────────────┘ │
│ ┌─────────────────────────────┐ │
│ │ Chemistry • 5h ago          │ │
│ │ ┌───────────────┐           │ │
│ │ │  [Formula     │ OCR:      │ │
│ │ │   diagram]    │ "H2O +    │ │
│ │ │               │ NaCl..."  │ │
│ │ └───────────────┘           │ │
│ └─────────────────────────────┘ │
├─────────────────────────────────┤
│  📷    👥    💬    👤           │
│              ───                │
└─────────────────────────────────┘
```

### 4. Messages/Feed Screen (Social Mode)
```
┌─────────────────────────────────┐
│ Stories                    ➕   │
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
│ │  💬 Reply                   │ │
│ └─────────────────────────────┘ │
├─────────────────────────────────┤
│  📷    👥    💬    👤           │
│              ───                │
└─────────────────────────────────┘
```

### 5. Profile Screen
```
┌─────────────────────────────────┐
│             Profile             │
├─────────────────────────────────┤
│      ┌────────────┐             │
│      │            │             │
│      │    👤      │             │
│      │            │             │
│      └────────────┘             │
│        @username                │
│                                 │
│   📚 12 Classes  📸 48 Snaps   │
├─────────────────────────────────┤
│  Study Streak: 🔥 7 days        │
├─────────────────────────────────┤
│  > Notification Settings        │
│  > Privacy                      │
│  > Theme Preferences            │
│  > Help & Support               │
│  > About                        │
│                                 │
│  Sign Out                       │
├─────────────────────────────────┤
│  📷    👥    💬    👤           │
│                    ───          │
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
    ┌──────────┬─────────┬────────┴────────┬──────────┐
    │          │         │                  │          │
  Camera    Groups   Messages            Profile    (Modal)
             │          │                             Overlays
    ┌────────┴───┐  ┌───┴────┐
    │            │  │        │
Group List   Group  Study  Social
  View      Detail  Mode   Mode
```

### Navigation Methods
1. **Tab Bar**: Primary navigation between main sections
2. **Swipe Gestures**: Quick navigation in camera view
3. **Modal Overlays**: For creation/editing actions
4. **Back Navigation**: Contextual back buttons or swipe-back
5. **Deep Links**: Jump to specific group/message

### State Persistence
- Current mode (Study/Social) persists across app sessions
- Last viewed group remains selected
- Camera returns to last used (front/back)
- Tab navigation remembers scroll position 