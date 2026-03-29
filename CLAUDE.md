# photography-portfolio

## Implementation Plan

**Architecture:** Fully static. Photos live at `public/photos/{year}/{month}/`. A build-time script (`scripts/generate-manifest.mjs`) scans the tree, generates WebP thumbnails via `sharp`, and writes `src/data/photos-manifest.json`. All routes import the manifest directly — no database.

**Current state:** Glass aesthetic implemented (color palette, `liquid-blur`, `glass-edge`, `pop`, `glass-card` utilities). TanStack Start scaffold with root layout, Header, Footer, ThemeToggle.

**Key modules:**
- `scripts/generate-manifest.mjs` — scans photos, generates thumbs, writes manifest
- `src/types/photos.ts` — `Photo`, `MonthEntry`, `YearEntry`, `PhotoManifest` types
- `src/data/photos-manifest.json` — auto-generated, gitignored
- `src/components/Lightbox.tsx` — modal overlay with keyboard nav, preloading
- `src/components/PhotoGrid.tsx` — responsive thumbnail grid
- `src/components/FeaturedStrip.tsx` — horizontal latest photos for home hero
- `src/components/YearTabs.tsx` — year selector for archive
- `src/components/MonthRow.tsx` — archive month row with thumbnails
- `src/routes/archive/index.tsx` — archive home (year tabs + month list)
- `src/routes/archive/$year.$month.tsx` — month gallery + lightbox
- `src/routes/contact.tsx` — contact form + info
- `src/server/send-contact-email.ts` — Resend server function

**Design spec:** `docs/superpowers/specs/2026-03-28-photography-portfolio-design.md`
**Implementation plan:** `docs/superpowers/plans/2026-03-28-photography-portfolio.md`

## Project Overview

A photography portfolio web application that organizes and displays photos in a monthly archive format. The gallery allows browsing through curated collections of work grouped by month and year, with a clean, image-focused layout that prioritizes visual presentation.

## Tech Stack

- **Languages**: TypeScript, JavaScript
- **Frameworks**: TanStack Start
- **Package Manager**: pnpm
- **Other Tools**: sharp (thumbnails), Resend (email)

## Commands

```bash
pnpm install                        # Install dependencies
pnpm dev                            # Start dev server
pnpm build                          # Production build
pnpm test                           # Run tests
pnpm lint                           # Lint
pnpm type-check                     # Type check
```

## Code Standards

- **Formatter**: Prettier
- **Indentation**: Tabs
- **Quotes**: single
- **Exports**: Named exports preferred over default exports

## Architecture

project-root/
├── public/
│   ├── photos/                      # Photo originals (committed)
│   │   └── {year}/{month}/          # e.g. 2025/march/*.jpg
│   │       └── thumbs/              # Auto-generated WebP thumbnails (gitignored)
│   ├── favicon.ico
│   └── robots.txt
├── scripts/
│   └── generate-manifest.mjs        # Build-time thumbnail + manifest generator
├── src/
│   ├── components/
│   │   ├── Header.tsx               # Glass nav bar with site links
│   │   ├── Footer.tsx               # Glass footer
│   │   ├── ThemeToggle.tsx           # Light/dark/auto theme switcher
│   │   ├── Lightbox.tsx             # Full-screen photo viewer overlay
│   │   ├── PhotoGrid.tsx            # Responsive thumbnail grid
│   │   ├── FeaturedStrip.tsx        # Horizontal latest photos strip
│   │   ├── YearTabs.tsx             # Year selector tabs
│   │   └── MonthRow.tsx             # Archive month row with previews
│   ├── data/
│   │   └── photos-manifest.json     # Auto-generated (gitignored)
│   ├── routes/
│   │   ├── __root.tsx               # Root layout
│   │   ├── index.tsx                # Home — hero + featured strip
│   │   ├── about.tsx                # About page
│   │   ├── contact.tsx              # Contact form + info
│   │   └── archive/
│   │       ├── index.tsx            # Year tabs + month list
│   │       └── $year.$month.tsx     # Month gallery + lightbox
│   ├── server/
│   │   └── send-contact-email.ts    # Resend email server function
│   ├── types/
│   │   └── photos.ts               # Photo manifest type definitions
│   ├── router.tsx                   # TanStack Router setup
│   └── styles.css                   # Global styles + glass utilities
├── docs/
│   └── superpowers/
│       ├── specs/                   # Design specifications
│       └── plans/                   # Implementation plans
├── package.json
├── tsconfig.json
└── vite.config.ts

## Additional Notes

- Adding photos: create `public/photos/{year}/{month}/` directories with image files, then run `pnpm dev` or `pnpm build` — thumbnails and manifest are auto-generated
- The `from` address in `send-contact-email.ts` uses `onboarding@resend.dev` (Resend's sandbox). Update to a verified domain for production.
- Set `RESEND_API_KEY` and `CONTACT_EMAIL` environment variables for the contact form to work
