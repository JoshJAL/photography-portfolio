# Joshua Levine Photography

A dark, image-first photography portfolio built with TanStack Start. The site
organizes original photographs into a chronological monthly archive, generates
responsive thumbnails at build time, supports deep-linked gallery lightboxes,
and includes a Resend-backed contact form.

## Stack

- TanStack Start and TanStack Router
- React 19, Vite, and Nitro
- TypeScript and Tailwind CSS v4
- React Three Fiber and Three.js for the ambient bokeh field
- Sharp for build-time WebP thumbnails
- Resend for contact email
- Vitest, Testing Library, ESLint, Prettier, and React Doctor
- pnpm

## Getting started

Requires Node.js `>=22.22.2` and pnpm `11.16.0`.

```bash
pnpm install
cp .env.example .env
pnpm dev
```

The development server runs at `http://localhost:3000`. Photo thumbnail and
manifest generation runs before development, production builds, tests, and type
checks.

## Environment

| Variable             | Required | Purpose                                                         |
| -------------------- | -------- | --------------------------------------------------------------- |
| `RESEND_API_KEY`     | Yes      | Resend API key used by the contact server function.             |
| `CONTACT_EMAIL`      | Yes      | Destination address for contact submissions.                    |
| `CONTACT_FROM_EMAIL` | No       | Verified sender; falls back to Resend's sandbox sender address. |

Do not commit `.env` or live credentials. Automated tests validate the contact
contract without making a Resend request.

## Commands

```bash
pnpm dev           # Generate photo data and start Vite on port 3000
pnpm build         # Generate photo data and build the production app
pnpm preview       # Preview a production build
pnpm format        # Format supported files
pnpm format:check  # Verify formatting
pnpm lint          # Run ESLint with zero warnings allowed
pnpm typecheck     # Generate photo data and run strict TypeScript checks
pnpm test          # Generate photo data and run the Vitest suite once
pnpm check         # Format check, lint, typecheck, tests, and build
```

For React-specific diagnostics:

```bash
pnpm dlx react-doctor@latest --verbose --scope changed
pnpm dlx react-doctor@latest --verbose --scope full
```

## Architecture

```text
public/photos/{year}/{month} originals
    -> scripts/generate-manifest.mjs
    -> generated WebP thumbnails + src/data/photos-manifest.json
    -> home, archive, and month gallery routes

src/router.tsx
    -> generated TanStack route tree
    -> persistent root document
    -> ambient bokeh + fixed header + route content + footer

contact route
    -> validated TanStack server function
    -> Resend
```

The route tree, thumbnail directories, and photo manifest are generated. They
must not be edited by hand.

### Routes

- `/` — introduction and latest photographs
- `/archive` — year controls and monthly collections
- `/archive/$year/$month?photo=<index>` — responsive gallery and optional
  deep-linked lightbox
- `/about` — photography statement
- `/contact` — public links and contact form

### Source layout

```text
src/
├── components/
│   ├── archive/       # Year and month archive controls
│   ├── background/    # Static fallback and deterministic Three.js bokeh
│   ├── footer/        # Persistent site footer
│   ├── gallery/       # Latest strip, grid, photo tile, and dialog lightbox
│   ├── header/        # Fixed desktop navigation and mobile menu
│   └── ui/            # Shared glass, heading, button, and tilt primitives
├── data/              # Generated photo manifest
├── routes/            # Thin TanStack routes plus ignored -pages/ content
├── server/            # Validated contact email function
├── test/              # Shared browser/test setup
├── types/             # Photo manifest contracts
├── utils/             # Route tint, transition, and site configuration
├── router.tsx         # Router construction
└── styles.css         # Tailwind theme and global visual system
```

## Adding photographs

1. Add original `.jpg`, `.jpeg`, `.png`, or `.webp` files to a lowercase month
   directory such as `public/photos/2026/august/`.
2. Run `pnpm dev` or `pnpm build`.
3. The generator reads original dimensions, creates 400-pixel longest-edge WebP
   thumbnails at 80% quality, removes orphaned thumbnails, and rewrites the
   newest-first manifest.

Only original photographs are committed. `public/photos/**/thumbs/` and
`src/data/photos-manifest.json` are ignored generated artifacts. Thumbnail
freshness is filename-based: when replacing an original without renaming it,
delete its existing thumbnail before regenerating.

## Deployment notes

The photo archive is static and needs no database. The contact route requires a
server runtime with the Resend variables above. `pnpm-workspace.yaml` explicitly
allows the native build steps required by Sharp, esbuild, and Lightning CSS and
enforces pnpm release-age and trust-policy checks.
