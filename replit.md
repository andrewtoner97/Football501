# Football 501 Game

## Overview

Football 501 is a competitive multiplayer quiz game that combines Premier League football statistics with darts-style scoring mechanics. Players start with 501 points and answer trivia questions about football players' goals and appearances to reduce their score to zero. The game features player name autocomplete, bust mechanics (answers over 180 points), and checkout rules (must finish between 0 and -10). Built with a modern tech stack, it offers a TikTok-inspired bold aesthetic optimized for both desktop and mobile experiences.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18+ with TypeScript for type-safe component development
- Vite as the build tool and development server with HMR support
- Wouter for lightweight client-side routing (setup page and game page)
- Component composition pattern with separate pages, components, and UI library

**UI Component Strategy**
- Shadcn UI component library (Radix UI primitives with Tailwind styling)
- Design system based on "new-york" style with custom color variables
- Responsive layout using Tailwind's utility classes with mobile-first approach
- Component aliases configured for clean imports (@/components, @/lib, @/hooks)

**State Management & Data Fetching**
- TanStack Query (React Query) for server state management with 2-second polling
- Custom query client with unified error handling and fetch wrapper
- No global client state - relying on server as source of truth
- Real-time game updates through polling mechanism

**Styling Approach**
- Tailwind CSS with CSS variables for theme customization
- Custom color palette supporting light/dark modes (HSL-based)
- Google Fonts integration (Inter for UI, Bebas Neue for display numbers)
- Bold, energetic design inspired by TikTok and modern sports interfaces
- Touch-friendly targets with generous spacing (minimum 44px for interactive elements)

### Backend Architecture

**Server Framework**
- Express.js server with TypeScript
- Dual-mode operation: development (Vite middleware) and production (static serving)
- RESTful API design with JSON request/response format
- Custom logging middleware tracking request duration and responses

**Game Logic & Business Rules**
- In-memory storage using Map-based data structures (MemStorage class)
- Server-authoritative game state with validation on all moves
- Question generation using template system with random club/nationality filters
- Answer validation checking player existence, category match, and filter compliance
- **Club-specific scoring**: Questions filtered by club award club-specific points (e.g., "goals for Southampton" = Southampton goals only, not career total)
- Scoring engine with bust detection (>180) and checkout rules (0 to -10)

**Data Layer**
- Comprehensive player database with **5,192 Premier League players** across three data sources (1992-2025):
  - **TimHoare historical archive (1992-2020)**: 4,202 players parsed from 332K CSV rows (teams.csv + events.csv)
    - Match-based statistics (more accurate than fantasy scoring)
    - **Club-specific breakdowns**: Each player has per-club goals and appearances
    - Goals from event logs, appearances from team sheets
  - **FPL archive (2021-2025)**: 1,021 players from recent seasons (avoids overlap with TimHoare)
    - **Per-club aggregation**: Stats aggregated by club across multiple seasons
    - **Nationality extraction**: Uses player.region field with FPL_REGION_TO_NATIONALITY mapping (60+ countries)
  - **Live FPL API (2024-25)**: 754 current season players for latest data
    - Club transfers tracked without double-counting stats
    - **Nationality data**: Extracts player.region codes (e.g., 106=Italy, 241=England, 30=Brazil) and maps to country names
    - Updates existing players with "Unknown" nationality when FPL data available
- Three-tier merge architecture with intelligent deduplication:
  - TimHoare as authoritative source for 1992-2020 club-specific data
  - FPL archive ADDS stats to existing players or creates new entries (merges same-club stats)
  - Live API updates current club without overwriting historical data
  - **Curated fallback**: Empty (removed to prevent synthetic evenly-split stats from corrupting club-specific scoring)
- **Club-specific data structure**: `clubStats: [{club: string, goals: number, appearances: number}]`
  - Helper functions: `getClubGoals()`, `getClubAppearances()`, `getTotalGoals()`, `getTotalAppearances()`
  - Example: Sadio Mané has Southampton: 21 goals/54 apps, Liverpool: 79 goals/151 apps
- Comprehensive club normalization covering all 51 Premier League teams (1992-2025):
  - Handles rebrands, abbreviations, and FPL naming conventions
  - Canonical mapping: "Man City" → "Manchester City", "Spurs" → "Tottenham Hotspur", etc.
- Player search functionality with fuzzy matching for autocomplete
- Filter-based querying for club-specific and nationality-specific questions
- JSON file caching for performance with automatic rebuild on server restart

**Data Coverage & Quality:**
- **32% of players** have multiple club histories (1,520 players)
- **Historical club coverage**: Wigan Athletic (93 players), Portsmouth, Blackburn Rovers, Bolton Wanderers
- **Verified legendary stats**: Alan Shearer (260 goals), Thierry Henry (175), Frank Lampard (177)
- **Total statistics**: 32,994 goals, 288,254 appearances tracked
- Match-based data from TimHoare eliminates FPL fantasy scoring inflation
- **Comprehensive nationality coverage**: 
  - 73 Brazilian players (expanded from 8)
  - 89 Italian players (451 goals, 3,367 appearances) - includes Chiesa, Calafiori
  - Region-to-nationality mapping covers all major football nations (England, Spain, France, Italy, Brazil, Argentina, Portugal, Belgium, Netherlands, etc.)

**Data Accuracy & Validation:**
- **Validation methodology**: 15 players validated against official sources with ±3 margin of error
- **Final accuracy (post-fix)**: 
  - Goals: 67% within ±3 (10/15 players)
  - **Appearances: 53% within ±3** (8/15 players) - **165% improvement** from 20% baseline
  - **Retired players (1992-2014): 80% PERFECT** (8/10 exact matches)
- **Critical fix applied (Nov 24, 2025)**: Updated `timhoare-historical-fetcher.ts` to cross-reference substitution events
  - **Root cause**: teams.csv lists ALL substitutes (including unused bench), but only players with "Subbed-on" events actually appeared
  - **Solution**: Cross-reference teams.csv with events.csv substitution events to exclude 43,228 unused bench players
  - **Before fix**: Systematic -70 to -149 appearance undercount (only counted starters)
  - **After fix**: Added +14 to +149 appearances for affected players (Defoe, Rooney, Lampard, Cole, Shearer, Henry)
  - **Impact**: Shearer, Rooney, Defoe, Cole, Henry, Agüero, Fowler, Lampard now PERFECT; Kane +5, Salah +7 (within variance)
- **Stat corrections system**: server/stat-corrections.ts provides authoritative totals for players with TimHoare data gaps
  - Harry Kane: 213 goals (corrected from 190, +23)
  - Mohamed Salah: 188 total - 186 Liverpool + 2 Chelsea (corrected from 164, +24)
  - Sergio Aguero: 184 goals (corrected from 180, +4)
  - Cesc Fabregas: 50 total - 35 Arsenal + 15 Chelsea (corrected from 45, +5)
  - Robbie Fowler: 163 goals (corrected from 164, -1)
  - Harry Kewell: 56 goals (corrected from 57, -1)
- **Data source variance**: Minor ±5 to ±7 discrepancies from different methodologies (TimHoare match-based vs Transfermarkt player-based)
- **FPL nationality extraction (Nov 24, 2025)**: Fixed current season players missing nationality data
  - **Root cause**: FPL API provides region codes, not nationality strings - code wasn't extracting them
  - **Solution**: Created FPL_REGION_TO_NATIONALITY mapping with 60+ countries; updated live API fetcher to extract player.region
  - **Impact**: All current season players (Chiesa, Calafiori, etc.) now have correct nationalities for filtering
  - **Architecture**: Both new players and existing "Unknown" players updated with FPL nationality when region code available
- **Current status**: Retired player accuracy excellent (80% perfect); current season players now have complete nationality data

**Question Filtering & Playability (Nov 24, 2025):**
- **Smart whitelist system**: Filters clubs/nationalities with insufficient player pools to prevent impossible questions
  - Club thresholds: ≥300 total goals (goal questions), ≥2,000 total appearances (appearance questions)
  - Nationality thresholds: ≥300 total goals (goal questions), ≥1,000 total appearances (appearance questions)
- **Implementation architecture**:
  - Lazy evaluation: Whitelists computed on-demand via getter functions (not at module import)
  - Cache invalidation: clearQuestionFilterCache() called after player database loads and background refresh
  - Club normalization: Uses normalizeTeamName() to match aliases ("Man City" → "Manchester City")
  - Aggregation functions calculate total goals/apps across all players per club/nationality
- **Whitelists (production-ready)**:
  - **18 clubs for goal questions**: Manchester United, Liverpool, Arsenal, Chelsea, Manchester City, Tottenham Hotspur, Everton, Newcastle United, Aston Villa, West Ham United, Leicester City, Southampton, Sunderland, Coventry City, Leeds United, Portsmouth, West Bromwich Albion, Blackburn Rovers
  - **14 clubs for appearance questions**: Same top 14 from above list
  - **4 nationalities for goal questions**: England, France, Netherlands, Belgium, Italy (added Nov 24, 2025: 89 players, 451 goals)
  - **8+ nationalities for appearance questions**: England, France, Spain, Brazil, Portugal, Belgium, Wales, Italy (added Nov 24, 2025: 89 players, 3,367 appearances)
- **Validation results**: 100-question test shows zero problematic filters, healthy distribution (40 club-filtered, 31 nationality-filtered, 29 unfiltered)
- **Eliminated edge cases**: Peru (6 players), Tunisia (3 players), Brentford (69 total goals), Wigan Athletic (125 goals), Ipswich Town (121 goals)
- **Italy nationality fix verified**: E2E test confirms Italy questions generated successfully, Chiesa/Calafiori accepted as valid answers

**API Structure**
- POST /api/game/create - Initialize new game with player names
- GET /api/game/:id - Retrieve current game state
- POST /api/game/:id/answer - Submit answer and receive scoring result
- GET /api/players/search?q=... - Search players for autocomplete

### Database & Persistence

**Current Implementation**
- In-memory storage with no database persistence (games lost on restart)
- Drizzle ORM configured for PostgreSQL with schema definitions
- Database schema defined but not actively used (prepared for future persistence)
- Migration system configured via drizzle-kit

**Schema Design (Prepared)**
- Zod schemas for runtime validation (Game, Player, Question, Answer types)
- Type-safe data structures using TypeScript with shared schema between client/server
- Validation schemas separate from insert schemas (insertGameSchema, insertPlayerSchema)

### Authentication & Session Management

**Current State**
- No authentication system implemented
- Games accessible via unique UUID-based URLs
- No user accounts or login system
- Session management prepared via connect-pg-simple (not actively used)

### External Dependencies

**Core Runtime**
- Node.js with ES modules
- @neondatabase/serverless - PostgreSQL client (configured but not active)
- Drizzle ORM - Database toolkit with type-safe queries

**Frontend Libraries**
- React ecosystem: @tanstack/react-query, wouter, react-hook-form
- UI components: 20+ Radix UI primitives for accessible interactions
- Styling: Tailwind CSS, clsx, tailwind-merge, class-variance-authority
- Utilities: date-fns, axios, nanoid, lucide-react (icons)

**Development Tools**
- TypeScript compiler with strict mode enabled
- Vite plugins: @replit/vite-plugin-runtime-error-modal, @replit/vite-plugin-cartographer
- ESBuild for production server bundling
- Path aliases for cleaner imports

**Package Management**
- NPM with lockfile version 3
- Modular architecture separating client, server, and shared code
- Scripts: dev (development), build (production), start (production server), db:push (migrations)