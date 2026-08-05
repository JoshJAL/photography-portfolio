# photography-portfolio

## Implementation Plan

### Current state

- The application is a TanStack Start/React 19 photography portfolio. Photo data is fully filesystem-backed; there is no photo database, photo API, authentication layer, or client data store.
- Committed originals live in `public/photos/{year}/{month}/`. The repository currently contains 89 originals in January (28), February (30), and March (31) 2025.
- `scripts/generate-manifest.mjs` discovers those originals, generates ignored 400px WebP thumbnails with Sharp, and writes the ignored `src/data/photos-manifest.json`. `dev` and `build` run the generator before Vite.
- The home page automatically features the first (newest) manifest month. The archive provides year selection, month summaries, thumbnail grids, and a full-image lightbox.
- A contact form calls one TanStack Start server function backed by Resend. It is separate from the static photo pipeline.
- The next archive milestone is to import the curated 2025–2026 JPEG exports without changing the 89 existing originals, regenerate the derived assets, and add an integration test for the complete manifest.

### Architectural decisions

1. **Keep photo content static and build-time generated.** Committed originals provide stable public URLs and work with Vite/Nitro static asset handling. A generated JSON manifest is sufficient for archive metadata and avoids runtime storage or queries.
2. **Treat originals as source-of-truth and derived files as disposable.** Only original files under `public/photos/{year}/{month}/` are tracked. `thumbs/` and `src/data/photos-manifest.json` remain ignored and are recreated locally or during `dev`/`build`.
3. **Use chronological directory names as the content model.** Numeric year folders and lowercase English month folders map directly to `/photos/{year}/{month}/{filename}` and `/archive/{year}/{month}`. Empty months are omitted.
4. **Preserve the manifest schema.** Routes and components share the types in `src/types/photos.ts` and import the generated JSON directly. Archive expansion should require no route, prop, API, or schema changes.
5. **Optimize only newly imported public media.** Existing January–March 2025 edits are immutable. New JPEGs are auto-oriented, bounded to 3200px, converted to sRGB progressive JPEG at quality 85 with MozJPEG, stripped of private metadata, validated, and atomically moved into place.
6. **Test the generator through its real filesystem output.** The manifest integration test runs the generator first, then checks exact chronology, counts, paths, dimensions, uniqueness, and derived-file existence.

### Dependency graph

```text
Canon/Nikon JPEG exports (outside repository)
  -> optimized originals in public/photos/{year}/{month}/
    -> scripts/generate-manifest.mjs + sharp
      -> public/photos/{year}/{month}/thumbs/*.webp (ignored)
      -> src/data/photos-manifest.json (ignored)
        -> home route -> FeaturedStrip -> TiltCard
        -> archive index -> YearTabs + MonthRow -> TiltCard
        -> month route -> PhotoGrid -> TiltImage -> React Three Fiber/Three
                       -> Lightbox

vite.config.ts
  -> Nitro + TanStack Start + TanStack Router generation
  -> src/routeTree.gen.ts -> src/router.tsx
  -> Tailwind CSS -> src/styles.css -> root route

src/routes/__root.tsx
  -> Header + route content + Footer + TanStack devtools

src/routes/contact.tsx
  -> src/server/send-contact-email.ts -> Resend API
```

### Module responsibilities

- `scripts/generate-manifest.mjs` — scans valid year/month directories, creates/removes WebP thumbnails as needed, records original dimensions, sorts years and months newest-first, and writes the photo manifest.
- `src/types/photos.ts` — shared `Photo`, `MonthEntry`, `YearEntry`, and `PhotoManifest` shape used by manifest consumers.
- `src/data/photos-manifest.json` — generated and ignored build input; it must exist before TypeScript/Vite resolve route imports.
- `src/router.tsx` — constructs the TanStack Router from the generated route tree and configures scroll restoration/preloading.
- `src/routeTree.gen.ts` — TanStack Router-generated route registration and type augmentation; never edit manually.
- `src/routes/__root.tsx` — document metadata, global stylesheet, shared Header/Footer shell, scripts, and devtools.
- `src/routes/index.tsx` — home hero and the newest manifest month's featured strip.
- `src/routes/about.tsx` — static portfolio description.
- `src/routes/contact.tsx` — contact details, controlled submission status, and invocation of the email server function.
- `src/routes/archive/index.tsx` — archive year state and month-row list for the selected year.
- `src/routes/archive/$year.$month.tsx` — resolves route params against the manifest, renders the gallery/not-found state, and owns lightbox selection.
- `src/server/send-contact-email.ts` — validates contact input and sends it through Resend using environment configuration.
- `src/components/Header.tsx` — sticky global navigation.
- `src/components/Footer.tsx` — site, email, and social links.
- `src/components/FeaturedStrip.tsx` — first five photos from the latest collection, linking to a preselected lightbox image.
- `src/components/YearTabs.tsx` — presentational year selector.
- `src/components/MonthRow.tsx` — month label/count and four-thumbnail archive preview.
- `src/components/PhotoGrid.tsx` — responsive gallery grid delegating interaction to `TiltImage`.
- `src/components/Lightbox.tsx` — full-resolution modal, wraparound navigation, keyboard controls, body-scroll lock, and adjacent-image preloading.
- `src/components/TiltCard.tsx` — reusable pointer-driven CSS 3D tilt/glare wrapper with reduced-motion handling.
- `src/components/TiltImage.tsx` — accessible thumbnail interaction that mounts a React Three Fiber texture plane on hover.
- `src/styles.css` — Tailwind v4 entry point, design tokens, glass utilities, layout, navigation, lightbox, and animation styles.
- `vite.config.ts` — Vite plugin composition for devtools, Nitro, aliases, Tailwind, TanStack Start, and React.
- `tsconfig.json` — strict bundler-mode TypeScript settings and `#/*`/`@/*` source aliases.
- `package.json` / `pnpm-lock.yaml` — scripts and pinned dependency graph.
- `public/` — directly served site icons/metadata plus tracked photo originals and ignored derived thumbnails.
- `docs/superpowers/` — historical design specification and original implementation checklist; useful context, but parts no longer match the current UI.
- `README.md`, `CLAUDE.md`, and `GEMINI.md` — repository guidance inherited from earlier scaffolding; some command and architecture details are stale.

### Archive population work

1. Inventory case-insensitive `.jpg`/`.jpeg` files beneath external `Month YYYY` directories, including nested June 2026 `CoL`; reject all other formats.
2. Verify expected source/unique counts, decoded-pixel duplicate handling, destination collisions, and the hashes of all 89 existing originals before writing.
3. Optimize the 628 new images to temporary sibling files with Sharp, validate JPEG format/dimensions/sRGB/metadata removal, and atomically rename them without modifying external sources or overwriting existing portfolio files.
4. Regenerate all derived thumbnails and the manifest, then assert the expected two years, 16 non-empty months, and 717 photos.
5. Add `scripts/generate-manifest.test.ts`, run `pnpm test`, `pnpm exec tsc --noEmit`, and `pnpm build`, then inspect the archive, latest collection, merged months, lightbox, and network-loaded media in the shared browser preview.

### Gotchas and tooling debt

- `public/photos/**/thumbs/` and `src/data/photos-manifest.json` are intentionally ignored. A clean checkout needs `node scripts/generate-manifest.mjs` before standalone type checking; `dev` and `build` already do this.
- Existing thumbnails are reused solely by filename. The generator does not compare source mtimes/content, so a replaced original can leave a stale thumbnail unless that thumbnail is removed first.
- Thumbnail names are based on filename stems. Two originals in one month with different extensions but the same stem would collide.
- The generator accepts PNG/WebP in the public archive even though the current import policy accepts only JPEG exports.
- The existing 89 originals include both `.jpg` and `.jpeg`; do not normalize or recompress them. Four February portfolio edits intentionally differ from current external Canon copies.
- The Canon/Nikon export trees can overlap. November 2025 `_NZF2104.jpg` is one decoded-pixel duplicate and the Nikon copy is authoritative.
- Source metadata may encode orientation and location. New imports must apply orientation before resize and must not carry EXIF, IPTC, or XMP into public files.
- There are no `lint` or `type-check` package scripts and no lint/Prettier configuration. Use `pnpm exec tsc --noEmit`; formatting conventions are not consistently applied in existing files.
- `pnpm test` currently has no committed test files until the manifest integration test is added.
- Several dependencies use `latest` or a nightly Nitro alias, which reduces reproducibility when the lockfile is refreshed.
- Devtools are rendered unconditionally by the root route. The contact form also retains placeholder links, a Resend sandbox sender, and environment-dependent delivery.
- `README.md`, `CLAUDE.md`, `GEMINI.md`, the web-app manifest, and historical design docs contain scaffold-era or stale claims (including removed components and commands).
- `pnpm-workspace.yaml` is an untracked user-owned file. Do not stage, modify, or delete it.
- The photo archive and build output are large; expect manifest generation and production builds to consume substantial disk and time.

## Project Overview

A photography portfolio web application that organizes and displays photos in a monthly archive. The gallery prioritizes image presentation and provides chronological browsing, thumbnail grids, and a keyboard-accessible lightbox.

## Build & Test

- Install: `pnpm install`
- Generate manifest/thumbnails: `node scripts/generate-manifest.mjs`
- Development server: `pnpm dev`
- Tests: `pnpm test`
- Type check: `pnpm exec tsc --noEmit`
- Production build: `pnpm build`
- Preview production build: `pnpm preview`
- Lint: no lint command is currently configured

## Code Standards

- **Languages**: TypeScript and JavaScript (ES modules)
- **Framework**: TanStack Start with React 19
- **Package manager**: pnpm
- **Formatting target**: tabs and single quotes for hand-authored TypeScript/JavaScript; preserve surrounding style in existing mixed-format files
- **Exports**: named exports preferred, except established default exports such as Header/Footer and Vite config
- **Generated files**: never hand-edit `src/routeTree.gen.ts`, thumbnails, or the photo manifest

## Testing Requirements

- Run `pnpm test` before handoff.
- Run `pnpm exec tsc --noEmit` for strict type checking.
- Run `pnpm build` to exercise manifest generation and the production bundle.
- For archive/media changes, verify expected file counts, image properties, preservation hashes, and representative browser behavior.

## Architecture

```text
project-root/
├── public/
│   ├── photos/{year}/{month}/        # tracked originals
│   │   └── thumbs/                   # generated WebP thumbnails (ignored)
│   └── icons + web manifest + robots.txt
├── scripts/
│   └── generate-manifest.mjs         # photo discovery, thumbnailing, manifest output
├── src/
│   ├── components/                   # archive UI, lightbox, navigation, tilt effects
│   ├── data/photos-manifest.json     # generated archive data (ignored)
│   ├── routes/                       # home, archive, month, about, and contact routes
│   ├── server/send-contact-email.ts  # Resend-backed server function
│   ├── types/photos.ts               # manifest schema
│   ├── routeTree.gen.ts              # generated route graph
│   ├── router.tsx                    # router construction
│   └── styles.css                    # Tailwind entry and global design system
├── docs/superpowers/                 # historical design/implementation documentation
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
└── vite.config.ts
```

## Additional Notes

- Add public originals only under numeric year/lowercase month directories, then regenerate derived data.
- Set `RESEND_API_KEY` and `CONTACT_EMAIL` for contact delivery; replace the sandbox sender with a verified domain before production use.
