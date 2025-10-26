# The Pad - Local-First Notebook Application

## Overview

The Pad is a local-first idea notebook application designed to provide a distraction-free writing environment that mimics physical paper. The application focuses on capturing, developing, and organizing ideas with a calm, paper-sheet aesthetic. Currently, the project has a dual-architecture setup with both a vanilla JavaScript implementation (using IndexedDB for local storage) and a React/TypeScript foundation (with PostgreSQL database support via Drizzle ORM).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Dual Frontend Approach:**

1. **Vanilla JavaScript Implementation** (client/public/)
   - Pure JavaScript with no frameworks
   - Custom paper-sheet design system using CSS
   - Direct DOM manipulation for UI updates
   - Local-first architecture using IndexedDB
   - Designed for offline-first operation
   - **Rationale**: Provides a lightweight, framework-free solution that emphasizes simplicity and offline capability

2. **React/TypeScript Implementation** (client/src/)
   - React 18 with TypeScript
   - Vite as build tool and development server
   - Wouter for client-side routing
   - TanStack Query for server state management
   - shadcn/ui component library built on Radix UI primitives
   - Tailwind CSS with custom design tokens
   - **Rationale**: Enables scalable component architecture and type safety for complex features

**Design System:**
- Custom paper-sheet aesthetic with light-only color palette
- System font stack for native OS appearance
- Generous spacing (8px baseline grid)
- Soft shadows and subtle textures mimicking physical paper
- Single accent color (soft teal #5EADA6) for focus states
- Maximum content width of 720px for optimal reading

**State Management:**
- TanStack Query for server-side data fetching and caching
- React hooks for local component state
- Custom query client configuration with infinite stale time and disabled auto-refetch

### Backend Architecture

**Express.js Server:**
- TypeScript-based Express server
- RESTful API architecture (routes prefixed with /api)
- Session-based architecture with custom logging middleware
- **Rationale**: Lightweight, flexible server framework with strong TypeScript support

**Development Setup:**
- Vite middleware integration for HMR in development
- Hot module replacement for React components
- Custom error overlay for runtime errors (Replit-specific)
- Cartographer plugin for code intelligence (development only)

**Production Build:**
- Separate client and server builds
- Client built to dist/public via Vite
- Server bundled with esbuild (ESM format, external packages)
- Static file serving in production mode

### Data Storage Solutions

**Dual Storage Strategy:**

1. **IndexedDB (Vanilla Implementation):**
   - Database: "thepad" version 1
   - Object store: "ideas" with auto-generated UUID keys
   - Indexes: createdAt, updatedAt, status, title_lower, tags_flat
   - Schema: id, title, createdAt, updatedAt, status, tags, capture, develop, query, next
   - **Rationale**: Enables true offline-first functionality with no server dependency

2. **PostgreSQL (React Implementation):**
   - Drizzle ORM for type-safe database queries
   - Neon serverless PostgreSQL adapter
   - Schema defined in TypeScript with Zod validation
   - Migrations managed via drizzle-kit
   - **Rationale**: Provides robust relational data storage for multi-user scenarios and complex queries

**Current Schema (PostgreSQL):**
- Users table: id (UUID), username (unique), password
- Prepared for expansion to include ideas/notes tables

### Authentication & Authorization

**Current Implementation:**
- Basic user schema with username/password fields
- Session management prepared via connect-pg-simple (PostgreSQL session store)
- No authentication routes currently implemented
- **Rationale**: Foundation laid for future authentication features

### Build & Development Tools

**TypeScript Configuration:**
- Strict mode enabled for type safety
- Path aliases: @/ for client, @shared/ for shared code, @assets/ for attached assets
- ESNext module system with bundler resolution
- Incremental builds with cached type information

**CSS Processing:**
- PostCSS with Tailwind CSS and Autoprefixer
- Custom CSS variables for design tokens (HSL color space)
- shadcn/ui configuration with "new-york" style preset

**Package Management:**
- npm with lockfile version 3
- Monorepo structure with shared dependencies

## External Dependencies

### UI Component Libraries
- **Radix UI Primitives**: Comprehensive set of unstyled, accessible components (accordions, dialogs, dropdowns, popovers, etc.)
- **shadcn/ui**: Pre-styled component library built on Radix UI
- **lucide-react**: Icon library for React components
- **cmdk**: Command palette component
- **vaul**: Drawer component primitive
- **embla-carousel-react**: Carousel/slider functionality

### Data & Forms
- **TanStack Query (v5)**: Server state management and data fetching
- **React Hook Form**: Form state management with validation
- **Zod**: Schema validation and type inference
- **@hookform/resolvers**: Resolver for integrating Zod with React Hook Form
- **drizzle-zod**: Integration between Drizzle ORM and Zod schemas

### Database & ORM
- **Drizzle ORM**: Type-safe SQL ORM for PostgreSQL
- **@neondatabase/serverless**: Neon serverless PostgreSQL driver
- **drizzle-kit**: CLI tool for database migrations and schema management
- **connect-pg-simple**: PostgreSQL session store for Express

### Styling & Utilities
- **Tailwind CSS**: Utility-first CSS framework
- **class-variance-authority**: Utility for managing component variants
- **clsx**: Conditional className utility
- **tailwind-merge**: Intelligently merge Tailwind classes
- **date-fns**: Date manipulation and formatting

### Build Tools & Development
- **Vite**: Build tool and development server
- **esbuild**: JavaScript bundler for server-side code
- **tsx**: TypeScript execution for development
- **@replit/vite-plugin-runtime-error-modal**: Runtime error display
- **@replit/vite-plugin-cartographer**: Code intelligence features
- **@replit/vite-plugin-dev-banner**: Development environment banner

### Charting (Prepared)
- **recharts**: React charting library
- Chart configuration utilities prepared in ui/chart.tsx

### Notable Design Decisions

1. **Dual Architecture**: The project maintains both vanilla JavaScript and React implementations, suggesting a transition period or A/B testing scenario
2. **Local-First Priority**: The vanilla implementation emphasizes offline capability and local data storage
3. **Type Safety**: Heavy use of TypeScript and Zod for runtime and compile-time type checking
4. **Accessibility**: Radix UI primitives ensure WCAG-compliant accessible components
5. **Design Consistency**: Custom CSS variable system maintains consistent theming across components
6. **Minimal External State**: TanStack Query configuration prevents excessive refetching and network calls