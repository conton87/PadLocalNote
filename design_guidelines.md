# Design Guidelines for "The Pad"

## Design Approach
**System Selected**: Custom paper-sheet design system (no frameworks)
**Rationale**: This is a focused, distraction-free notebook app requiring a tactile, calm aesthetic that mimics physical paper to create a contemplative writing environment.

## Core Design Principles
1. **Paper-First Aesthetic**: Digital interpretation of a physical notebook
2. **Subtlety Over Flash**: Minimal motion, soft transitions, tactile textures
3. **Focused Clarity**: Single-column layouts, no sidebars or navigation clutter
4. **Persistent Calm**: Light-only palette maintaining consistent serenity

## Visual Design System

### Color Palette
- **Base**: Pure white (#FFFFFF) backgrounds
- **Neutrals**: Soft greys for dividers, shadows, and subtle borders (#F5F5F5, #E5E5E5, #D0D0D0)
- **Accent**: Single calm color for focus states and active elements (suggested: soft blue #4A90E2 or muted teal #5EADA6)
- **Status Indicators**: Soft grey tint overlay (rgba(0,0,0,0.04)) for closed/archived ideas
- **Text Hierarchy**: Near-black (#1A1A1A) for primary, medium grey (#666666) for secondary

### Typography System
- **Font Stack**: System fonts only - `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- **Heading Scale**: 
  - App Title: 24px, medium weight
  - Idea Titles: 18px, bold
  - Section Labels: 14px, medium weight
  - Body/Metadata: 14px, regular
- **Line Height**: Generous spacing (1.6-1.8) for comfortable reading
- **Text Areas**: Large, readable 16px with 1.7 line-height for extended writing

### Spacing & Layout System
- **Tailwind-equivalent units**: Use multiples of 8px (8, 16, 24, 32, 48) for consistent rhythm
- **Container Widths**: Center column max-width 720px for optimal reading
- **Card Spacing**: 16px vertical gaps between cards
- **Internal Padding**: 24px padding for cards and editor panels
- **Field Spacing**: 16px between form fields, 32px between major sections

## Component Design

### List View Components
1. **Header Bar** (fixed top)
   - App title "The Pad" (left-aligned, 24px from edge)
   - Search input (right-aligned, 300px width, subtle border, 16px from edge)
   
2. **Idea Cards**
   - White background with soft drop shadow (0 2px 8px rgba(0,0,0,0.06))
   - Subtle paper grain texture using CSS filter or layered rgba gradients
   - Rounded corners (6px border-radius)
   - Card contents: Bold title, human-readable date (e.g., "2 hours ago"), status tag, preview text (first 80 characters of last edited section)
   - Hover state: Slight shadow increase (0 4px 12px rgba(0,0,0,0.08))

3. **Floating Action Button**
   - Position: Fixed bottom-right, 32px from edges
   - Size: 56px circle
   - Icon: Plus symbol, white on accent color background
   - Shadow: Prominent but soft (0 4px 16px rgba(0,0,0,0.12))
   - Hover: Subtle scale (1.05) with shadow increase

4. **Empty State**
   - Centered soft text "No ideas yet" (14px, grey #999999)
   - No illustrations or decorative elements

### Editor View Components
1. **Editor Panel**
   - Slides in from right with 120-160ms ease transition
   - Full-height panel with same paper texture and shadow as cards
   - 48px top padding for breathing room

2. **Editor Header**
   - Auto-generated date (read-only, small grey text)
   - Title input field (borderless, 24px font, bold, placeholder "Untitled idea")
   - Status dropdown and Close/Reopen toggle (horizontally aligned, 16px spacing)

3. **Text Sections**
   - Four stacked full-width textareas: Capture, Develop, Query, Next
   - Section labels (14px, medium weight, 8px bottom margin)
   - Textarea styling: Borderless, minimal background (rgba(0,0,0,0.02)), 16px padding, focus outline in accent color
   - Minimum height: 120px per section, auto-expand with content

4. **Tags Component**
   - Token input with comma/Enter key separation
   - Chips: Small rounded pills (4px radius, light grey background, 6px vertical + 10px horizontal padding)
   - Chip close button: Small × symbol, hover darkens

5. **Disabled Features**
   - "Attachments" and "Voice Note" buttons with muted appearance (#CCCCCC)
   - Tooltip on hover: "Not enabled in this build"

## Motion & Transitions
- **View Transitions**: 120-160ms ease for list/editor slide
- **Card Hover**: 200ms ease for shadow changes
- **Input Focus**: 150ms ease for outline appearance
- **Opacity Fades**: 100ms for subtle reveals
- **No Complex Animations**: No parallax, bounce, or elaborate keyframes

## Interaction Patterns
- **Auto-save Indicator**: Subtle "Saved" text appears briefly (300ms fade in/out) after debounce completes
- **Search**: Live filtering with instant results (no search button needed)
- **Status Toggle**: Immediate visual update - card tint changes without reload
- **Keyboard Navigation**: Visual focus states using accent color outline (2px solid)

## Texture & Depth
- **Paper Grain Effect**: CSS-only implementation using:
  - Layered subtle gradients (rgba overlays)
  - Optional: CSS filter noise if supported
- **Shadow Strategy**:
  - Resting: 0 2px 8px rgba(0,0,0,0.06)
  - Elevated: 0 4px 16px rgba(0,0,0,0.12)
  - Never harsh or dark shadows

## Responsive Behavior
- **Mobile**: Single column maintained, floating button repositioned to 16px from edges
- **Tablet/Desktop**: Center column with max-width, generous side margins
- **Editor**: Full-screen on mobile, side panel (60% width) on desktop

## Quality Standards
- All interactive elements have clear hover/focus states
- Minimum touch target size: 44x44px for mobile
- Sufficient color contrast (WCAG AA minimum)
- No layout shift during content loading
- Smooth transitions never exceed 200ms

## Images
**No images required** - This is a text-focused application with a minimal aesthetic. All visual interest comes from typography, whitespace, subtle textures, and the paper-like card treatment.