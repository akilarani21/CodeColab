# Design Guidelines: Room-Based Collaborative Code Editor

## Design Approach
**Reference-Based Approach**: Inspired by VS Code/Monaco Editor, Google Meet, and GitHub Copilot - creating a next-gen developer collaboration platform with techy, professional aesthetics.

## Core Visual Identity

### Color System
- **Base Theme**: Polished dark theme throughout (similar to VS Code dark theme)
- **Neon Accents**: Electric blue, cyan, and purple for highlights, borders, active states, and participant cursors
- **High Contrast**: Sharp UI elements with strong contrast for professional developer environment

### Typography
- **Primary**: Inter (UI elements, labels, buttons)
- **Code**: JetBrains Mono (code editor, terminal output)
- **Alternative**: SF Pro (system text where appropriate)
- Minimal, futuristic approach with clean hierarchy

### Layout System
- **Spacing Units**: Tailwind units of 2, 4, 6, and 8 for consistent rhythm
- **Grid-based**: Clean, structured layouts with strong hierarchy
- **Responsive**: Maintain professional appearance across all viewports

## Application Layout Structure

### Room Editor Layout
```
┌─────────────────────────────────────────────────┐
│ Header (controls, room code, host tools)        │
├────────┬─────────────────────────┬──────────────┤
│ File   │                         │ Chat Panel   │
│ Explorer│   Monaco Code Editor    │ (toggle)     │
│ (left) │      (center)           │ AI Assistant │
│        │                         │ (toggle)     │
├────────┴─────────────────────────┴──────────────┤
│ Execution Output + Complexity Analysis (bottom) │
└─────────────────────────────────────────────────┘
```

## Component Library

### Glassmorphism Panels
- Semi-transparent backgrounds with backdrop blur
- Subtle borders with neon accent glow
- Applied to: Chat panel, AI assistant, audio call overlay, modal dialogs
- Soft shadow depth for floating effect

### Audio Call Interface
- **Participant Tiles**: Circular user avatars arranged in grid
- **Animated Equalizer Rings**: Pulsing circles around active speakers
- **Mute Indicators**: Visual badges on tiles
- **Host Controls**: Floating control bar with glassmorphism treatment

### Code Editor (Monaco)
- **Participant Cursors**: Color-coded with username labels
- **Selection Highlights**: Semi-transparent overlays in participant colors
- **Live Typing Feedback**: Smooth cursor animations
- **Syntax Highlighting**: Standard VS Code dark theme

### Chat Panel
- Message bubbles with subtle glow on hover
- Code snippet cards with syntax highlighting
- Reaction emojis floating effect
- System alerts with distinct styling (icon + message)

### AI Assistant Panel
- Card-based interface for suggestions
- Complexity badges (O(n), O(log n)) with color coding
- Expandable sections for detailed explanations
- Action buttons (Apply, Copy, Dismiss) with neon accents

### Dashboard
- **Room Cards**: Grid layout with glassmorphism effect, showing room code, participants, last activity
- **Analytics Charts**: Line/bar charts with neon gradient fills
- **Recent Rooms**: List view with quick join buttons
- **Performance Metrics**: Stat cards with icons and trend indicators

## Micro-Animations
- **Cursor Movement**: Smooth interpolation between positions
- **Typing Feedback**: Subtle character fade-in
- **Panel Transitions**: Slide + fade when toggling chat/AI panels
- **Run Results**: Fade-in with upward motion for output display
- **Button Hovers**: Soft glow increase on neon accents
- Keep animations subtle and professional (200-300ms duration)

## User Flow Screens

### 1. Landing/Create-Join Room
- Centered card with glassmorphism
- Two prominent CTAs: "Create Room" and "Join Room"
- Input field for 6-digit alphanumeric code
- Generated code display with copy button

### 2. Host Dashboard
- Control panel with room management tools
- Lock/unlock room toggle
- Permission matrix for participants
- Start/end session button
- AI settings configuration

### 3. Main Room Editor
- Full-height layout as described above
- Collapsible file explorer
- Toggleable right panels (chat/AI)
- Bottom execution panel expands on run

### 4. Execution Output Panel
- Split view: Console output | Complexity analysis
- Performance metrics: execution time, memory usage
- AI improvement suggestions as expandable cards
- Color-coded complexity indicators (green=good, yellow=moderate, red=needs optimization)

## Visual Effects
- **Soft Glows**: Applied to active elements, buttons on hover, panel borders
- **Futuristic Icons**: Line-style icons (Heroicons or similar) with stroke animations
- **Grid Background**: Subtle grid pattern on dashboard screens
- **Gradient Overlays**: Used sparingly on cards and headers

## Special Treatments
- **Room Code Display**: Large, monospace font with copy functionality and subtle pulsing border
- **Participant List**: Colored dots matching cursor colors, online status indicators
- **File Explorer**: Tree structure with folder/file icons, active file highlighted
- **Export Options**: Modal with checkboxes for code, chat, AI logs, complexity reports

## Images
No photographic images required - this is a pure developer tool. All visual interest comes from UI elements, code syntax highlighting, charts, and neon accents creating a futuristic coding environment.