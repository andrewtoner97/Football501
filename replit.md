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
- Scoring engine with bust detection (>180) and checkout rules (0 to -10)

**Data Layer**
- Player database with 2,055 Premier League players across three sources:
  - 143 curated historical players (pre-2016 legends with full club histories)
  - 1,650 players from FPL historical archive (2016-2025 seasons)
  - 754 current season players from live Fantasy Premier League API
- Three-tier data merging architecture with deduplication and stat reconciliation
- Team name normalization to prevent duplicate club entries
- Player search functionality with fuzzy matching for autocomplete
- Structured player data including goals, appearances, clubs[], and nationality
- Filter-based querying for club-specific and nationality-specific questions
- JSON file caching for performance with automatic rebuild on server restart

**Data Limitations & Known Issues:**
- FPL archive only covers 2016-2025, so pre-2016 coverage relies on manual curation (143 players)
- FPL stats may include cup competitions, causing minor stat inflation vs official PL-only totals
- Historical clubs (e.g., Wigan relegated 2013) have limited player coverage from archive
- For comprehensive all-time coverage (1992-present), would need alternative data source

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