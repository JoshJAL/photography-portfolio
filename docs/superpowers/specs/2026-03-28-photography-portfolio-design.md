# Photography Portfolio — Design Spec

## Overview

A photography portfolio web application that organizes and displays photos in a
monthly archive format. Built with TanStack Start, Tailwind CSS v4, and a glass
aesthetic matching the user's existing portfolio. Fully static — no database.
Photos live on the filesystem, a build-time script generates thumbnails and a
JSON manifest, and all routes consume the manifest directly.

## Architecture: Fully Static / Build-Time

Photos are committed to the repo under `public/photos/{year}/{month}/`. A Node
script runs before each build to scan the directory tree, generate WebP
thumbnails via `sharp`, and write a JSON manifest that serves as the app's data
layer. No database, no API calls, no runtime server logic for photo data.

### Photo Directory Convention

```
public/photos/
├── 2025/
│   ├── march/
│   │   ├── photo1.jpg
│   │   ├── photo2.jpg
│   │   └── thumbs/          # auto-generated
│   │       ├── photo1.webp
│   │       └── photo2.webp
│   ├── february/
│   │   └── ...
│   └── january/
│       └── ...
└── 2024/
    └── ...
```

- Year directories contain month directories (lowercase names: `january`,
  `february`, etc.)
- Month directories contain original images (`.jpg`, `.jpeg`, `.png`, `.webp`)
- `thumbs/` subdirectories are auto-generated — add `public/photos/**/thumbs/`
  and `src/data/photos-manifest.json` to `.gitignore`

### Build-Time Manifest Generation

**Script:** `scripts/generate-manifest.mjs`

**Process:**

1. Scan `public/photos/` for `{year}/{month}/*.{jpg,jpeg,png,webp}`
2. For each image, use `sharp` to generate a 400px (longest edge) WebP thumbnail
   at 80% quality, saved to
   `public/photos/{year}/{month}/thumbs/{filename}.webp`
3. Read image dimensions from originals via `sharp`
4. Skip thumbnails that already exist (fast incremental rebuilds)
5. Delete orphaned thumbs if the original was removed
6. Write `src/data/photos-manifest.json`

**Manifest format:**

```json
{
  "years": [
    {
      "year": 2025,
      "months": [
        {
          "month": "march",
          "label": "March",
          "count": 12,
          "photos": [
            {
              "filename": "photo1.jpg",
              "src": "/photos/2025/march/photo1.jpg",
              "thumb": "/photos/2025/march/thumbs/photo1.webp",
              "width": 4000,
              "height": 2667
            }
          ]
        }
      ]
    }
  ]
}
```

Years sorted newest-first. Months sorted newest-first within each year.

**Package.json integration:**

- `"dev": "node scripts/generate-manifest.mjs && vite dev --port 3000"`
- `"build": "node scripts/generate-manifest.mjs && vite build"`

**Dependency:** `sharp` as a dev dependency.

## Routes & Pages

```
src/routes/
├── __root.tsx             # Root layout (Header, Footer, glass theme)
├── index.tsx              # Home — hero + featured photos
├── about.tsx              # About page
├── contact.tsx            # Contact page (info + form)
└── archive/
    ├── index.tsx          # Archive home — year tabs, month list
    └── $year.$month.tsx   # Month gallery — photo grid + lightbox
```

### Home Page (`/`)

- Display title in Fraunces font with subtitle text
- **Featured photo strip**: 3-5 most recent photos from the latest month in the
  manifest, displayed as a horizontal row of glass-edged thumbnail cards.
  Clicking a photo navigates to that month's archive and opens the lightbox on
  that photo.
- "Browse the archive" CTA button linking to `/archive`
- Auto-features the latest month (newest entry in manifest). No manual curation
  needed.
- Clicking a featured photo navigates to `/archive/{year}.{month}?photo={index}`
  — the gallery route reads the `photo` search param to open the lightbox on
  that specific image.

### Archive Page (`/archive`)

- **Year tabs** across the top (2025, 2024, ...) — clicking a tab filters to
  that year
- **Month list** below the active tab: each row shows month name, photo count,
  and 3-4 thumbnail previews from the manifest
- Clicking a month row navigates to `/archive/{year}.{month}`
- Only months with photos are shown; empty months are omitted

### Month Gallery (`/archive/2025.march`)

- Header: "March 2025" display title + photo count
- Responsive photo grid using thumbnails with proper aspect ratios (dimensions
  from manifest prevent layout shift)
- Clicking any photo opens the lightbox overlay

### About Page (`/about`)

- Static content in a glass card. Already exists, needs final copy.

### Contact Page (`/contact`)

- Two-column layout (stacked on mobile, side-by-side on desktop)
- **Left column**: Email address (mailto link), social links (icons), optional
  short blurb
- **Right column**: Contact form with Name, Email, Message fields
- Glass button submit (bittersweet → naples-yellow hover style)
- Client-side validation (required fields, email format)
- Submission via TanStack Start server function → Resend API to send email
- Success/error state displayed after submission
- No database storage — fire and forget

## Lightbox Component

Modal overlay for viewing full-resolution photos within the month gallery.

**Behavior:**

- Opens when clicking any photo in the grid — shows the full-res original
  (loaded on demand, grid shows thumbs)
- Dark translucent backdrop overlay
- Image sized to fit viewport with `object-fit: contain`
- Left/right glass-styled arrow buttons + keyboard arrow key navigation
- Wraps around at collection boundaries
- Close via backdrop click, Escape key, or X button
- Info bar at bottom showing position ("3 of 12")
- Fade-in on open, crossfade/slide between photos
- Body scroll locked while open
- Preloads next and previous images for instant navigation
- No URL change — purely a UI overlay. Back button leaves the gallery page, not
  the lightbox.

## Visual Design

Already implemented. Glass aesthetic matching the user's existing portfolio:

**Color palette:**

- `--color-davys-gray: #50514f` — base background
- `--color-bittersweet: #f25f5c` — accent (CTAs, highlights)
- `--color-naples-yellow: #ffe066` — secondary accent (hover states, kickers)
- `--color-cerulean: #247ba0` — tertiary (footer, info cards)
- `--color-verdigris: #70c1b3` — primary glass tint (header, cards)

**Glass utilities:** `liquid-blur`, `glass-edge`, `pop`, `subtle-pop`,
`glass-card`

**Fonts:** Fraunces (display titles), Manrope (body)

**Theme:** Dark-first with light mode support via ThemeToggle.

## Tech Stack (Final)

- **Framework:** TanStack Start (React 19, Vite 7, Nitro SSR)
- **Styling:** Tailwind CSS v4 with custom glass utilities
- **Image processing:** sharp (dev dependency, build-time only)
- **Email:** Resend (contact form server function)
- **Package manager:** pnpm
- **Language:** TypeScript
- **Removed from scope:** SQLite, Drizzle, Turso (not needed for static
  approach)
