# Photography Portfolio

## Framework and Package-Manager Guardrails

This repository uses TanStack Start, Vite, and Nitro. Framework APIs, generated
types, and conventions can change faster than model training data. Before
changing router, route, server-function, Vite, or Nitro behavior, inspect the
installed package source and types in `node_modules/` and check the current
official TanStack documentation. Follow deprecation notices and the versions
recorded in `pnpm-lock.yaml`.

Use pnpm exclusively. Run project commands with `pnpm`, add dependencies with
`pnpm add`, and commit `pnpm-lock.yaml` whenever dependency resolution changes.
Do not introduce npm, Yarn, or Bun lockfiles. Keep native dependency build
permissions and supply-chain policy in `pnpm-workspace.yaml`; do not restore a
`package.json#pnpm.onlyBuiltDependencies` block.

## Implementation Plan

### Current architecture and dependency flow

```text
public/photos/{year}/{month} originals
    -> scripts/generate-manifest.mjs + sharp
    -> public/photos/**/thumbs/*.webp (generated, ignored)
    -> src/data/photos-manifest.json (generated, ignored)
    -> src/types/photos.ts
    -> home, archive, and month-gallery routes
    -> archive and gallery components

src/router.tsx
    -> src/routeTree.gen.ts (generated)
    -> TanStack Router application router
    -> src/routes/__root.tsx persistent document, header, footer, and devtools

contact route form
    -> src/server/send-contact-email.ts
    -> Resend API
    -> { success: true } on success

PhotoGrid
    -> TiltImage
    -> React Three Fiber + Drei + Three.js hover tilt canvas
```

### Modernization constraints

- Node.js `>=22.22.2` and pnpm `11.16.0` are the supported runtime and package
  manager. Use pnpm exclusively; commit `pnpm-lock.yaml` whenever resolution
  changes.
- Nitro `3.0.260610-beta` is the sole approved prerelease dependency. It is
  explicitly pinned because TanStack Start's Vite/Nitro integration currently
  requires Nitro while the npm `latest` tag remains a beta. Do not replace it
  with a moving nightly alias.
- The dependency-modernization baseline had no test cases. Keep the router smoke
  test that establishes the public route set, and do not add DOM-test packages
  merely for that test.
- `pnpm test` and `pnpm type-check` must generate the ignored photo manifest
  before running Vitest or `tsc --noEmit`.
- `src/data/photos-manifest.json`, `public/photos/**/thumbs/*`, and
  `src/routeTree.gen.ts` are generated. Never hand-edit them. The manifest and
  thumbnails remain ignored; commit the route tree only when the official router
  generator changes it.
- Empty or malformed photo directories must still generate `{ "years": [] }`.
  Thumbnail freshness is existence-based, not source-mtime-based.
- Preserve every public route, the `?photo=<index>` gallery link behavior, the
  manifest schema, and `sendContactEmail({ name, email, message })` returning
  `{ success: true }` on success.
- Keep `vite-tsconfig-paths`: source imports use the active `#/` path alias.
  Vite plugin configuration follows the official `tanstackStart(), nitro(),
  viteReact()` ordering, with Tailwind, path aliases, and devtools retained.
- `pnpm-workspace.yaml` owns native-build approval. Keep `esbuild`, `sharp`, and
  `lightningcss` allowed there; never restore
  `package.json#pnpm.onlyBuiltDependencies`.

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
TypeScript's organize-imports action would. Use the active `#/` alias for source
imports and relative imports within the same feature folder.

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
`pnpm dev`, `pnpm test`, `pnpm type-check`, or `pnpm build` to regenerate the
ignored derived files. Commit original photos only when the user explicitly
includes them in scope.

## Verification and Documentation Policy

- Run focused tests while implementing, then the full `pnpm check` pipeline.
- React work also requires React Doctor; resolve findings instead of suppressing
  them unless the user explicitly approves a documented exception.
- Browser-check all affected routes at desktop and phone widths, including focus,
  reduced motion, dialog behavior, view transitions, WebGL fallback, and console.
- Do not track new planning Markdown under `docs/`. Existing historical planning
  documents remain tracked and must not be removed merely because of this policy.
