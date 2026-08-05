# Photography Portfolio

## Framework and Package-Manager Guardrails

This repository uses TanStack Start with current TanStack packages and a Nitro
nightly. Framework APIs, generated types, and conventions can change faster than
model training data. Before changing router, route, server-function, Vite, or
Nitro behavior, inspect the installed package source and types in `node_modules/`
and check the current official TanStack documentation. Follow deprecation notices
and the versions recorded in `pnpm-lock.yaml`.

Use pnpm exclusively. Run project commands with `pnpm`, add dependencies with
`pnpm add`, and commit `pnpm-lock.yaml` whenever dependency resolution changes.
Do not introduce npm, Yarn, or Bun lockfiles. Keep native dependency build
permissions and supply-chain policy in `pnpm-workspace.yaml`; do not restore a
`package.json#pnpm.onlyBuiltDependencies` block.

## Implementation Plan

### Bootstrap audit: current state

The March 2026 application is a TanStack Start photography archive. Original
photos are committed under `public/photos/{year}/{month}/`. A build-time Node
script uses Sharp to create ignored WebP thumbnails and an ignored JSON manifest.
The home, archive, month gallery, about, and contact routes import that manifest
directly. The only runtime server behavior is a validated Resend contact function.

At the start of the August 2026 redesign:

- Production builds and strict TypeScript checks pass.
- `pnpm test` fails because no tests exist.
- Lint, format, typecheck, and aggregate check scripts/configuration are missing.
- The UI still uses the older gray March backdrop and mixed formatting/imports.
- Each gallery tile can mount its own React Three Fiber canvas through
  `TiltImage`, creating unnecessary WebGL work and cached-texture mutation.
- The lightbox is a custom `role="dialog"` overlay with callback-dependent global
  keyboard subscriptions rather than a native modal dialog.
- Contact links contain placeholders, server validation is minimally bounded,
  and no environment template exists.
- React Doctor reports ten warnings and a score of 56/100.
- `AGENTS.md`, `CLAUDE.md`, and `GEMINI.md` previously disagreed and described
  modules that do not exist.
- `pnpm-workspace.yaml` is intentionally present and must retain the existing
  native-build allowances while gaining release-age and trust policy.

### Target architecture and rationale

Keep the photo archive fully filesystem-backed and preserve every public route,
route param, search param, manifest shape, photo asset, and contact result shape.
Port the visual language from the adjacent `new-portfolio` repository without
introducing a runtime cross-repository package:

- A single fixed ambient background owns deterministic, instanced Three.js bokeh.
  A CSS/blob floor renders first, WebGL is idle-deferred, reduced-motion users
  never mount WebGL, mobile uses fewer instances, device pixel ratio is capped,
  and rendering pauses while the document is hidden.
- The root route owns persistent chrome and the only semantic `<main id="top">`.
  Route components return articles and sections inside the persistent page shell.
- TanStack Router selects the `rack-focus` view-transition type only for pathname
  changes. Search/hash-only updates skip the transition, and header, footer, and
  background remain outside the transitioning content.
- Feature folders group archive, gallery, header, footer, background, and shared
  UI. Cross-directory imports use `@/`; files within a feature use relative
  imports.
- One CSS `TiltCard` primitive provides optional tilt/glare. Gallery tiles are
  native buttons containing dimensioned images, so keyboard semantics and image
  layout remain correct without per-photo WebGL.
- The lightbox uses `<dialog>.showModal()` for native modality and focus handling,
  with dialog keyboard/cancel/backdrop events, index clamping, wraparound,
  adjacent-image preloading, and reliable body-scroll restoration.
- Shared glass primitives expose narrow, explicit variant unions. `SITE_CONFIG`
  is the only source of public email and social URLs.
- Vitest, Testing Library, jsdom, ESLint, Prettier, and React Doctor form one
  repeatable quality pipeline. Doctor CI remains advisory initially.

### Dependency graph

```text
public/photos/{year}/{month} originals
    -> scripts/generate-manifest.mjs + sharp
    -> public/photos/**/thumbs/*.webp (generated, ignored)
    -> src/data/photos-manifest.json (generated, ignored)
    -> src/types/photos.ts contracts
    -> home/archive/month routes
    -> archive and gallery components

src/router.tsx
    -> src/utils/navigationTransitions.ts
    -> src/routeTree.gen.ts (generated)
    -> src/routes/__root.tsx
    -> ambient background + fixed header + route outlet + footer + devtools

current pathname
    -> src/utils/background/routeTint.ts
    -> AmbientBackground
    -> idle-loaded BokehCanvas
    -> deterministic BokehField instances

contact route form
    -> src/server/send-contact-email.ts input validator
    -> Resend API
    -> existing { success: true } result or user-facing error

Vitest setup
    -> utility and component tests
    -> format + lint + typecheck + test + build aggregate check
```

### Module map

```text
.github/workflows/react-doctor.yml      Advisory React Doctor CI with full Git history.
.env.example                            Resend key, destination, and optional verified sender.
.prettierignore                         Generated data/assets and build/test output exclusions.
.prettierrc.json                        Canonical formatting and Tailwind class sorting.
eslint.config.mjs                       Flat TypeScript/React Hooks/Refresh lint configuration.
pnpm-workspace.yaml                     pnpm native-build and supply-chain policy.
vitest.config.ts                        jsdom test discovery and setup.
vite.config.ts                          TanStack Start, Nitro, Tailwind, React, and @ alias setup.
scripts/generate-manifest.mjs           Scans originals, maintains thumbs, writes sorted manifest.
public/photos/                           Committed original photographs; generated thumbs below it.
src/data/photos-manifest.json           Generated archive data; imported statically by routes.
src/types/photos.ts                     Photo, month, year, and manifest domain contracts.
src/router.tsx                          Router construction, preloading, scroll, view transitions.
src/routeTree.gen.ts                    TanStack-generated route graph; never edit directly.
src/routes/__root.tsx                   Metadata, document, ambient background, chrome, sole main.
src/routes/index.tsx                    Hero, archive/about CTAs, latest-photo strip.
src/routes/archive/index.tsx            Year selection and month archive list.
src/routes/archive/$year.$month.tsx     Validated search, month lookup, grid, dialog lightbox.
src/routes/about.tsx                    Photography-specific about content.
src/routes/contact.tsx                  Connection links, validated contact form, result states.
src/server/send-contact-email.ts        Normalization/bounds validation and Resend server function.
src/components/archive/MonthRow.tsx     Tilted month panel with count and image previews.
src/components/archive/YearTabs.tsx     Accessible glass year controls.
src/components/background/              Ambient fallback, canvas host, deterministic bokeh field.
src/components/footer/Footer.tsx         Persistent dark-glass footer and canonical public links.
src/components/gallery/FeaturedStrip.tsx Latest-photo links that preserve deep-link search state.
src/components/gallery/Lightbox.tsx      Native dialog photo viewer and keyboard navigation.
src/components/gallery/PhotoGrid.tsx     Responsive collection of photo tiles.
src/components/gallery/PhotoTile.tsx     Native button, dimensioned thumbnail, CSS tilt/glare.
src/components/header/Header.tsx         Fixed glass-pill desktop/mobile navigation shell.
src/components/header/MobileMenu.tsx     Portalled Headless UI navigation menu.
src/components/ui/GlassButton.tsx        Native button wrapper with one variant union.
src/components/ui/GlassButtonLink.tsx    Typed TanStack link rendered as a glass button.
src/components/ui/GlassPanel.tsx         Shared glass surface with explicit tint variants.
src/components/ui/SectionHeading.tsx     Display heading, eyebrow, anchor, warm accent rule.
src/components/ui/TiltCard.tsx           Reduced-motion-safe pointer tilt and glare primitive.
src/utils/background/routeTint.ts        Exact/descendant route-to-palette tint selection.
src/utils/navigationTransitions.ts       Rack-focus constant and path-change selector.
src/utils/siteConfig.ts                  Canonical email, social, and main-portfolio URLs.
src/test/setup.ts                        Dialog, media-query, animation, and DOM test shims.
src/styles.css                           Fonts, palette, layout, glass, focus, dialog, transitions.
```

### Implementation sequence

1. Establish this file as the canonical instruction source; reduce `CLAUDE.md`
   and `GEMINI.md` to supported imports and commit only those documentation files.
2. Add the quality toolchain, dependencies, workspace policy, environment sample,
   ignore policy, and accurate README.
3. Port the shared font, palette, glass, fixed-canvas, deterministic bokeh, route
   tint, and rack-focus foundations.
4. Reorganize shared and feature UI, remove `TiltImage`, and implement accessible
   header, footer, photo tiles, and native-dialog lightbox.
5. Restyle all existing routes while preserving URLs and data contracts; clamp
   invalid photo query indices before opening the dialog.
6. Add unit/component coverage for route tinting, transition selection, tilt
   lifecycle, photo tiles, lightbox behavior, validation, buttons, and mobile nav.
7. Run formatting, lint, strict typecheck, tests, production build, aggregate
   check, full React Doctor, and manual desktop/mobile browser acceptance checks.

### Gotchas, edge cases, and technical debt

- TanStack file routes generate `src/routeTree.gen.ts`; route filenames and
  exported `Route` definitions are the source of truth.
- The month URL is `/archive/$year/$month`, even though the filename is
  `$year.$month.tsx`. Preserve `?photo=<index>` deep links and typed `search`
  objects on links.
- Search values are untrusted. Accept finite integer indices only and clamp them
  against the selected month before rendering a photo.
- Empty or malformed photo directories must still produce `{ "years": [] }`.
  Unknown month folder names sort behind recognized months and use their raw name
  as the display label.
- Thumbnail freshness is based on existence, not original modification time. If
  an original changes without changing its name, remove/regenerate its thumbnail.
- `src/data/photos-manifest.json`, thumbnails, and `src/routeTree.gen.ts` are
  generated. Never hand-edit them.
- Three.js must remain browser-only. Do not access `window`, `document`, canvas,
  or WebGL during SSR. Dispose textures and cancel scheduled browser work.
- `requestIdleCallback` is not universal. Keep the timeout fallback and the
  two-second maximum deferral.
- WebGL context availability is not guaranteed; the CSS/static fallback must
  remain visually complete beneath the canvas.
- Native dialogs throw if `showModal()` is called while already open. Guard open
  state and always restore any body style changed by the component.
- `document.startViewTransition` is progressive enhancement. Unsupported browsers
  must navigate normally; reduced-motion animation durations are zero.
- Never invoke Resend from automated tests. Validate contact input independently
  from the network handler and mock the server function at the route boundary.
- The TanStack development panels belong in development only and must not create
  hydration or production-bundle errors.
- Historical Markdown under `docs/superpowers/` remains tracked. Future planning
  Markdown under `docs/` is ignored by filename policy.

## Commands

```bash
pnpm install
pnpm dev
pnpm format
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm check
pnpm dlx react-doctor@latest --verbose --scope changed
pnpm dlx react-doctor@latest --verbose --scope full
```

Run `pnpm check` before handing off an implementation sweep. After React changes,
also run React Doctor with changed scope; use full scope for final verification.
Documentation-only instruction changes require a careful rendered-Markdown review
and `git diff`, but not the application test suite.

## Code Style

### Formatting

- Follow `.prettierrc.json`: 2 spaces, semicolons, single quotes (including JSX),
  no trailing commas, arrow-function parentheses, bracket spacing, 120-character
  code width, 80-character Markdown/MDX width, and `endOfLine: "auto"`.
- Let `prettier-plugin-tailwindcss` sort Tailwind classes using `src/styles.css`.
- Do not manually preserve formatting that disagrees with Prettier.

### Naming, files, and exports

- React components and component files use PascalCase.
- Hooks begin with `use`; utilities and utility filenames use lower camel case.
- Configuration-like constants use `UPPER_SNAKE_CASE`.
- Default-export each primary React component. Keep TanStack file-route `Route`
  exports, utilities, types, server functions, and configuration constants named.
- Keep props interfaces beside their component unless multiple modules share them.
- Put reusable UI in `components/ui/`; place domain UI in its feature directory.
  Avoid broad `helpers`, `misc`, or `common` folders.

### Import ordering

Use these groups, separated by exactly one blank line:

1. Side-effect imports.
2. Capitalized default/namespace imports.
3. Lowercase default/namespace imports.
4. Capitalized named value imports.
5. Lowercase named value imports.
6. Type-only imports.

Within that structure, remove unused imports and sort declarations/specifiers as
TypeScript's organize-imports action would. Use `@/` for cross-directory imports
and relative imports within the same feature folder. Do not use or restore `#/*`.

### TypeScript, React, and TanStack

- Keep TypeScript strict. Avoid `any`; narrow `unknown` with guards.
- Add explicit return types to exported async functions and shared utilities when
  inference does not make the contract obvious.
- Keep file routes thin: validate inputs, load/select data, compose feature UI,
  and define head metadata where appropriate.
- Use `createFileRoute` with a named `Route` export. Do not edit generated route
  registrations.
- Preserve typed TanStack links. Forward `to`, `params`, and `search` rather than
  degrading them to strings or generic anchor props.
- Validate and normalize search params in `validateSearch`; assume URL values are
  hostile or malformed.
- Use TanStack server functions for server mutations. Validate, normalize, and
  bound every input before a network or email side effect. Return only the stable
  result shape the client needs.
- Keep the root semantic structure valid: one `<main id="top">`; child routes use
  `<article>` and `<section>`.
- Prefer effects only for synchronization with external systems. Clean up event
  listeners, timers, animation frames, temporary styles, textures, and scroll
  locks.
- Honor reduced motion for visual effects and transitions.

### Tailwind and accessibility

- Use Tailwind CSS v4 and tokens/utilities defined in `src/styles.css`.
- Prefer existing `GlassPanel`, `SectionHeading`, `GlassButton`,
  `GlassButtonLink`, and `TiltCard` primitives before adding new variants.
- Use canonical Tailwind utilities instead of equivalent arbitrary values.
- Keep controls native when possible. Every interactive control needs visible
  keyboard focus, an accessible name, and keyboard behavior matching its element.
- Dimension images to prevent layout shift. Use empty `alt` only for intentionally
  decorative preview images.
- Keep comments for non-obvious framework behavior, data contracts, performance
  reasons, and edge cases; do not narrate straightforward code.

## Generated Assets and Photo Workflow

Never manually edit:

- `src/routeTree.gen.ts`
- `src/data/photos-manifest.json`
- `public/photos/**/thumbs/*`

Add originals to lowercase `public/photos/{year}/{month}/` folders, then run
`pnpm dev` or `pnpm build` to regenerate the ignored derived files. Commit original
photos only when the user explicitly includes them in scope.

## Verification and Documentation Policy

- Run focused tests while implementing, then the full `pnpm check` pipeline.
- React work also requires React Doctor; resolve findings instead of suppressing
  them unless the user explicitly approves a documented exception.
- Browser-check all affected routes at desktop and phone widths, including focus,
  reduced motion, dialog behavior, view transitions, WebGL fallback, and console.
- Do not track new planning Markdown under `docs/`. Existing historical planning
  documents remain tracked and must not be removed merely because of this policy.
