# Football 501 Game - Design Guidelines

## Design Approach
**Reference-Based**: Drawing from TikTok's bold, energetic aesthetic combined with modern sports gaming interfaces (ESPN, FIFA game menus, The Athletic). Focus on competitive, social gaming experience with clean information hierarchy.

## Core Design Principles
1. **Bold & Energetic**: Strong typography and decisive visual elements that capture TikTok's dynamic feel
2. **Competition-First**: Clear score visibility and turn progression at all times
3. **Mobile-Ready**: Touch-friendly targets, responsive layout (game playable on phones)
4. **Information Clarity**: Complex game rules made visually digestible

## Typography
- **Primary Font**: Inter or Roboto from Google Fonts (modern, sports-appropriate)
- **Accent Font**: Bebas Neue or Barlow Condensed for scores/numbers (bold, impactful)
- **Hierarchy**:
  - Game title: text-4xl/5xl font-black
  - Scores/numbers: text-6xl/7xl font-bold (accent font)
  - Questions: text-2xl font-semibold
  - Body text: text-base/lg font-medium
  - System messages: text-sm font-normal

## Layout System
**Spacing Units**: Tailwind's 4, 6, 8, 12, 16 (p-4, gap-6, h-8, mb-12, py-16)

**Game Layout Structure**:
- Fixed top bar: Player scores and turn indicator
- Central question area: Large, prominent question display
- Answer input zone: Centered, generous touch targets
- Side panel (desktop): Game history/previous answers
- Bottom action bar: Submit button, game controls

## Component Library

### Navigation/Header
- Fixed top bar with game logo and active player indicator
- Current scores displayed prominently for all players
- Turn counter and game phase indicator
- Menu icon for game options (new game, rules, quit)

### Core Game Components

**Question Card**:
- Large centered card with generous padding (p-8)
- Question text in bold, large type
- Subtle football/pitch-themed background treatment
- Category indicator (Goals/Appearances, Club/Nationality)

**Answer Input**:
- Large, centered text input field (minimum h-16)
- Autocomplete dropdown for player names
- Character-by-character search filtering
- Selected answer display with player photo placeholder
- Clear visual feedback for valid/invalid entries

**Score Display**:
- Individual player cards showing:
  - Player name (text-xl)
  - Current score (text-6xl, accent font)
  - Target remaining to checkout
  - Visual progress indicator
- Active player highlighted with border/glow treatment
- Previous answer recap with points scored

**Result Feedback**:
- Full-screen modal for answer results
- Large animated score change (+177 or BUST!)
- Correct answer details (player stats from API)
- Continue/Next Turn button
- Celebration animation for checkouts

**Game History Timeline**:
- Vertical timeline of previous answers (desktop side panel, mobile collapsible)
- Each entry shows: Player name, answer given, points scored
- Visual markers for busts and successful rounds

### Forms & Inputs
- Rounded input fields (rounded-lg)
- Large touch targets (min-h-12)
- Autofocus on answer input
- Enter key submission support
- Autocomplete with keyboard navigation

### Buttons
- Primary action: Large, rounded-lg, min-h-14, font-semibold
- Secondary actions: Outlined variant
- Disabled states clearly indicated
- No custom hover effects (use component defaults)

### Data Display
- Leaderboard grid: Player rankings, games won
- Stats cards: Total games, average score, best checkout
- Compact table format for game history

### Overlays & Modals
- Game rules modal: Multi-step walkthrough with examples
- New game setup: Player name inputs, game mode selection
- Winner celebration: Full-screen with confetti effect (CSS-only)
- Confirmation dialogs: Standard centered modal pattern

## Animations
**Use Sparingly - Only for**:
- Score number transitions (counting animation)
- Winner celebration (subtle confetti/burst effect)
- Bust indication (shake/flash effect)
- Turn transitions (smooth fade)

Avoid: Excessive scroll animations, unnecessary hover effects, distracting background motion

## Images
**No large hero image needed** - this is a game application, not a marketing page.

**Image Usage**:
- Player avatars: Small circular thumbnails (w-12 h-12) from API if available, fallback to initials
- Background: Subtle football pitch texture or gradient (very low opacity, not distracting)
- Trophy/medal icons for winners
- Use Heroicons for UI elements (menu, info, checkmark, x-mark)

## Accessibility
- Semantic HTML for all game state changes
- Announce score changes to screen readers
- Keyboard-navigable autocomplete
- ARIA labels for player scores and turn indicators
- High contrast ratios for all text
- Focus indicators on all interactive elements

## Key Screens/States
1. **Game Setup**: Player name entry, simple 2-column grid
2. **Active Game**: Split layout (scores top, question center, input below)
3. **Answer Submission**: Loading state while API validates
4. **Result Display**: Modal with score impact
5. **Game Over**: Winner announcement with stats recap, play again CTA