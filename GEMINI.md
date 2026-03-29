# photography-portfolio — Gemini Instructions

<!-- BOOTSTRAP: FIRST-RUN PLANNING — Remove this section after completion -->

> **IMPORTANT — First time reading this file?**
> Before doing ANY work, you MUST complete the planning steps below.
> Once planning is done, replace this entire section (from the BOOTSTRAP comment to the END BOOTSTRAP comment) with the plan you created.

1. Explore the full codebase — read every file referenced in the Architecture section
2. Map out the dependency graph between modules
3. Create a detailed implementation plan that covers:
   - Current state of the project (what exists, what's missing)
   - Key architectural decisions and their rationale
   - File-by-file breakdown of what each module does
   - Known gotchas, edge cases, or tech debt
4. Edit this file: replace this entire BOOTSTRAP section with your plan under a new `## Implementation Plan` heading
5. Commit the updated file so future sessions benefit from the plan

**Do not skip this step. Do not start coding until the plan is written into this file.**

<!-- END BOOTSTRAP -->

## Project Overview

A photography portfolio web application that organizes and displays photos in a monthly archive format. The gallery allows browsing through curated collections of work grouped by month and year, with a clean, image-focused layout that prioritizes visual presentation.

## Tech Stack

- **Languages**: TypeScript, JavaScript
- **Frameworks**: TanStack Start
- **Package Manager**: pnpm
- **Other Tools**: SQLite, Drizzle, turso

## Commands

Use these commands when working with this project:

```bash
pnpm install                        # Install dependencies
pnpm dev                            # Start dev server
pnpm build                          # Production build
pnpm test                           # Run tests
pnpm lint                           # Lint
pnpm type-check                     # Type check
```

## Code Standards

Follow these coding conventions:

- **Formatter**: Prettier
- **Indentation**: Tabs
- **Quotes**: single
- **Exports**: Named exports preferred over default exports

## Architecture

project-root/
├── public/                          # Static assets served directly
│   ├── favicon.ico
│   └── robots.txt
├── src/                             # All application source code
│   ├── api/                         # Server-side API route handlers
│   │   ├── users.ts                 # User-related API endpoints
│   │   └── posts.ts                 # Post-related API endpoints
│   ├── assets/                      # Images, fonts, and static files
│   │   ├── images/
│   │   └── fonts/
│   ├── components/                  # Reusable UI components
│   │   ├── common/                  # Shared generic components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Modal.tsx
│   │   │   └── index.ts             # Barrel export for common components
│   │   ├── layout/                  # Layout and structural components
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── index.ts
│   │   └── features/                # Feature-specific components
│   │       ├── auth/
│   │       │   ├── LoginForm.tsx
│   │       │   └── RegisterForm.tsx
│   │       └── dashboard/
│   │           ├── StatsCard.tsx
│   │           └── ActivityFeed.tsx
│   ├── hooks/                       # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useLocalStorage.ts
│   │   └── useFetch.ts
│   ├── lib/                         # Third-party library configurations
│   │   ├── queryClient.ts           # TanStack Query client setup
│   │   ├── axios.ts                 # Axios instance configuration
│   │   └── validators.ts            # Zod or Yup schema validators
│   ├── routes/                      # TanStack Start file-based routes
│   │   ├── __root.tsx               # Root layout and global providers
│   │   ├── index.tsx                # Home page route  "/"
│   │   ├── about.tsx                # About page route "/about"
│   │   ├── dashboard/
│   │   │   ├── index.tsx            # Dashboard index "/dashboard"
│   │   │   └── settings.tsx         # Settings route "/dashboard/settings"
│   │   └── auth/
│   │       ├── login.tsx            # Login page "/auth/login"
│   │       └── register.tsx         # Register page "/auth/register"
│   ├── server/                      # Server-only code and middleware
│   │   ├── middleware.ts            # Global server middleware
│   │   ├── session.ts               # Session management logic
│   │   └── db.ts                    # Database connection setup
│   ├── services/                    # Business logic and data fetching
│   │   ├── authService.ts           # Auth-related service functions
│   │   └── userService.ts           # User-related service functions
│   ├── store/                       # Global client state management
│   │   ├── authStore.ts             # Auth state (Zustand or similar)
│   │   └── uiStore.ts               # UI state (modals, themes, etc.)
│   ├── styles/                      # Global and base styles
│   │   ├── globals.css              # Global CSS resets and base styles
│   │   └── variables.css            # CSS custom properties and tokens
│   ├── types/                       # Shared TypeScript type definitions
│   │   ├── api.ts                   # API request and response types
│   │   ├── models.ts                # Core data model interfaces
│   │   └── index.ts                 # Barrel export for all types
│   ├── utils/                       # Pure utility and helper functions
│   │   ├── formatDate.ts
│   │   

## Additional Notes

Any other instructions the AI should follow...
