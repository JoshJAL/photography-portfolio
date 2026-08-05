# Photography Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a photography portfolio that serves photos from the filesystem,
organized in a monthly archive with a lightbox viewer, contact form, and glass
aesthetic.

**Architecture:** Fully static. A build-time Node script scans
`public/photos/{year}/{month}/`, generates WebP thumbnails via `sharp`, and
writes a JSON manifest. All routes import the manifest directly — no database,
no runtime API for photo data. Contact form uses a TanStack Start server
function with Resend.

**Tech Stack:** TanStack Start (React 19, Vite 7, Nitro SSR), Tailwind CSS v4,
sharp, Resend, TypeScript, pnpm

---

## File Map

```
scripts/
  generate-manifest.mjs        # Build-time: scan photos, generate thumbs, write manifest

src/
  data/
    photos-manifest.json        # Auto-generated manifest (gitignored)
  types/
    photos.ts                   # TypeScript types for manifest data
  components/
    Header.tsx                  # Modify: add Archive + Contact nav links
    Footer.tsx                  # Existing, no changes
    ThemeToggle.tsx              # Existing, no changes
    Lightbox.tsx                # New: modal overlay with prev/next navigation
    PhotoGrid.tsx               # New: responsive thumbnail grid
    FeaturedStrip.tsx           # New: horizontal row of latest photos for home hero
    YearTabs.tsx                # New: year tab selector for archive page
    MonthRow.tsx                # New: single month row with thumbs + count
  routes/
    __root.tsx                  # Existing, no changes
    index.tsx                   # Modify: replace placeholder with hero + featured strip
    about.tsx                   # Existing, no changes
    contact.tsx                 # New: contact page with form + info
    archive/
      index.tsx                 # New: archive home with year tabs + month list
      $year.$month.tsx          # New: month gallery with photo grid + lightbox
  server/
    send-contact-email.ts       # New: server function for Resend email

public/
  photos/                       # Photo directories (committed by user)
    {year}/{month}/*.jpg        # Originals
    {year}/{month}/thumbs/      # Auto-generated (gitignored)
```

---

## Task 1: Project Setup — Dependencies, Gitignore, Sample Photos

**Files:**

- Modify: `package.json`
- Modify: `.gitignore`
- Create: `public/photos/2025/march/` (sample photos for development)
- Create: `src/data/` (empty directory for manifest output)

- [ ] **Step 1: Install sharp as a dev dependency**

Run:

```bash
pnpm add -D sharp
```

- [ ] **Step 2: Install resend as a dependency**

Run:

```bash
pnpm add resend
```

- [ ] **Step 3: Update .gitignore**

Add these lines to the end of `.gitignore`:

```
# Generated photo thumbnails and manifest
public/photos/**/thumbs/
src/data/photos-manifest.json

# Visual companion
.superpowers/
```

- [ ] **Step 4: Create sample photo directory structure**

Run:

```bash
mkdir -p public/photos/2025/march
mkdir -p public/photos/2025/february
mkdir -p public/photos/2024/december
mkdir -p src/data
```

- [ ] **Step 5: Download sample photos for development**

Run:

```bash
curl -sL "https://picsum.photos/seed/port1/2400/1600" -o public/photos/2025/march/golden-hour.jpg
curl -sL "https://picsum.photos/seed/port2/1600/2400" -o public/photos/2025/march/city-rain.jpg
curl -sL "https://picsum.photos/seed/port3/2400/1600" -o public/photos/2025/march/morning-fog.jpg
curl -sL "https://picsum.photos/seed/port4/2400/1600" -o public/photos/2025/february/winter-light.jpg
curl -sL "https://picsum.photos/seed/port5/1600/2400" -o public/photos/2025/february/frozen-lake.jpg
curl -sL "https://picsum.photos/seed/port6/2400/1600" -o public/photos/2024/december/snow-trail.jpg
curl -sL "https://picsum.photos/seed/port7/2400/1600" -o public/photos/2024/december/quiet-street.jpg
curl -sL "https://picsum.photos/seed/port8/1600/2400" -o public/photos/2024/december/window-light.jpg
```

- [ ] **Step 6: Commit**

```bash
git add package.json pnpm-lock.yaml .gitignore public/photos/ src/data/
git commit -m "chore: add sharp, resend deps, sample photos, and gitignore for generated files"
```

---

## Task 2: Manifest Generation Script

**Files:**

- Create: `scripts/generate-manifest.mjs`
- Modify: `package.json` (update dev/build scripts)

- [ ] **Step 1: Create the manifest generation script**

Create `scripts/generate-manifest.mjs`:

```js
import { readdir, mkdir, rm, writeFile, stat } from 'node:fs/promises';
import { join, parse, extname } from 'node:path';
import sharp from 'sharp';

const PHOTOS_DIR = 'public/photos';
const MANIFEST_PATH = 'src/data/photos-manifest.json';
const THUMB_SIZE = 400;
const THUMB_QUALITY = 80;
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const MONTH_ORDER = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december'
];

const MONTH_LABELS = {
  january: 'January',
  february: 'February',
  march: 'March',
  april: 'April',
  may: 'May',
  june: 'June',
  july: 'July',
  august: 'August',
  september: 'September',
  october: 'October',
  november: 'November',
  december: 'December'
};

async function isDirectory(path) {
  try {
    return (await stat(path)).isDirectory();
  } catch {
    return false;
  }
}

async function getSubdirectories(dir) {
  const entries = await readdir(dir);
  const dirs = [];
  for (const entry of entries) {
    if (entry === 'thumbs' || entry.startsWith('.')) continue;
    if (await isDirectory(join(dir, entry))) {
      dirs.push(entry);
    }
  }
  return dirs;
}

async function getImages(dir) {
  const entries = await readdir(dir);
  return entries.filter(
    (f) => !f.startsWith('.') && IMAGE_EXTENSIONS.has(extname(f).toLowerCase())
  );
}

async function generateThumbnail(srcPath, thumbPath) {
  const meta = await sharp(srcPath).metadata();
  const longestEdge = Math.max(meta.width ?? 0, meta.height ?? 0);
  const scale = longestEdge > THUMB_SIZE ? THUMB_SIZE / longestEdge : 1;

  await sharp(srcPath)
    .resize(
      Math.round((meta.width ?? 0) * scale),
      Math.round((meta.height ?? 0) * scale),
      { fit: 'inside' }
    )
    .webp({ quality: THUMB_QUALITY })
    .toFile(thumbPath);

  return { width: meta.width ?? 0, height: meta.height ?? 0 };
}

async function processMonth(year, month, monthDir) {
  const images = await getImages(monthDir);
  if (images.length === 0) return null;

  const thumbDir = join(monthDir, 'thumbs');
  await mkdir(thumbDir, { recursive: true });

  // Clean orphaned thumbs
  try {
    const existingThumbs = await readdir(thumbDir);
    const imageBasenames = new Set(images.map((f) => parse(f).name));
    for (const thumb of existingThumbs) {
      if (!imageBasenames.has(parse(thumb).name)) {
        await rm(join(thumbDir, thumb));
      }
    }
  } catch {
    // thumbDir didn't exist yet, that's fine
  }

  const photos = [];
  for (const filename of images.sort()) {
    const srcPath = join(monthDir, filename);
    const thumbFilename = `${parse(filename).name}.webp`;
    const thumbPath = join(thumbDir, thumbFilename);

    let dimensions;
    try {
      await stat(thumbPath);
      // Thumb exists, just read dimensions from original
      const meta = await sharp(srcPath).metadata();
      dimensions = { width: meta.width ?? 0, height: meta.height ?? 0 };
    } catch {
      // Thumb doesn't exist, generate it
      console.log(`  Generating thumbnail: ${year}/${month}/${filename}`);
      dimensions = await generateThumbnail(srcPath, thumbPath);
    }

    photos.push({
      filename,
      src: `/photos/${year}/${month}/${filename}`,
      thumb: `/photos/${year}/${month}/thumbs/${thumbFilename}`,
      width: dimensions.width,
      height: dimensions.height
    });
  }

  return {
    month,
    label: MONTH_LABELS[month] ?? month,
    count: photos.length,
    photos
  };
}

async function main() {
  console.log('Generating photos manifest...');

  let yearDirs;
  try {
    yearDirs = await getSubdirectories(PHOTOS_DIR);
  } catch {
    console.log('No photos directory found, writing empty manifest.');
    await mkdir('src/data', { recursive: true });
    await writeFile(MANIFEST_PATH, JSON.stringify({ years: [] }, null, '\t'));
    return;
  }

  const years = [];

  for (const yearStr of yearDirs.sort().reverse()) {
    const yearNum = parseInt(yearStr, 10);
    if (isNaN(yearNum)) continue;

    const yearDir = join(PHOTOS_DIR, yearStr);
    const monthDirs = await getSubdirectories(yearDir);

    const months = [];
    for (const month of monthDirs) {
      const monthDir = join(yearDir, month);
      const result = await processMonth(yearStr, month, monthDir);
      if (result) months.push(result);
    }

    // Sort months newest-first using MONTH_ORDER
    months.sort(
      (a, b) => MONTH_ORDER.indexOf(b.month) - MONTH_ORDER.indexOf(a.month)
    );

    if (months.length > 0) {
      years.push({ year: yearNum, months });
    }
  }

  await mkdir('src/data', { recursive: true });
  await writeFile(MANIFEST_PATH, JSON.stringify({ years }, null, '\t'));
  const totalPhotos = years.reduce(
    (sum, y) => sum + y.months.reduce((s, m) => s + m.count, 0),
    0
  );
  console.log(
    `Manifest written: ${years.length} year(s), ${totalPhotos} photo(s)`
  );
}

main().catch((err) => {
  console.error('Manifest generation failed:', err);
  process.exit(1);
});
```

- [ ] **Step 2: Update package.json scripts**

Change the `dev` and `build` scripts in `package.json`:

```json
"dev": "node scripts/generate-manifest.mjs && vite dev --port 3000",
"build": "node scripts/generate-manifest.mjs && vite build"
```

- [ ] **Step 3: Run the script and verify output**

Run:

```bash
node scripts/generate-manifest.mjs
```

Expected: Console output showing thumbnail generation for each sample photo, and
`src/data/photos-manifest.json` created with the correct structure.

Verify:

```bash
cat src/data/photos-manifest.json | head -30
ls public/photos/2025/march/thumbs/
```

- [ ] **Step 4: Verify the build still passes**

Run:

```bash
pnpm build
```

Expected: Clean build with no errors.

- [ ] **Step 5: Commit**

```bash
git add scripts/generate-manifest.mjs package.json src/data/photos-manifest.json
git commit -m "feat: add build-time manifest generation script with sharp thumbnails"
```

---

## Task 3: TypeScript Types for Photo Manifest

**Files:**

- Create: `src/types/photos.ts`

- [ ] **Step 1: Create the types file**

Create `src/types/photos.ts`:

```ts
export type Photo = {
  filename: string;
  src: string;
  thumb: string;
  width: number;
  height: number;
};

export type MonthEntry = {
  month: string;
  label: string;
  count: number;
  photos: Photo[];
};

export type YearEntry = {
  year: number;
  months: MonthEntry[];
};

export type PhotoManifest = {
  years: YearEntry[];
};
```

- [ ] **Step 2: Commit**

```bash
git add src/types/photos.ts
git commit -m "feat: add TypeScript types for photo manifest"
```

---

## Task 4: Update Header Navigation

**Files:**

- Modify: `src/components/Header.tsx`

- [ ] **Step 1: Add Archive and Contact links to the Header**

Replace the nav link section in `src/components/Header.tsx`. The
`<div className="order-3 ...">` block should become:

```tsx
<div className='order-3 flex w-full flex-wrap items-center gap-x-4 gap-y-1 pb-1 text-sm font-semibold sm:order-2 sm:w-auto sm:flex-nowrap sm:pb-0'>
  <Link
    to='/'
    className='nav-link'
    activeProps={{ className: 'nav-link is-active' }}
  >
    Home
  </Link>
  <Link
    to='/archive'
    className='nav-link'
    activeProps={{ className: 'nav-link is-active' }}
  >
    Archive
  </Link>
  <Link
    to='/about'
    className='nav-link'
    activeProps={{ className: 'nav-link is-active' }}
  >
    About
  </Link>
  <Link
    to='/contact'
    className='nav-link'
    activeProps={{ className: 'nav-link is-active' }}
  >
    Contact
  </Link>
</div>
```

- [ ] **Step 2: Verify the build passes**

Run:

```bash
pnpm build
```

Expected: Build passes. (The `/archive` and `/contact` routes don't exist yet,
but TanStack Router won't fail at build time for that — the links just won't
match any route until we create them.)

- [ ] **Step 3: Commit**

```bash
git add src/components/Header.tsx
git commit -m "feat: add Archive and Contact links to header navigation"
```

---

## Task 5: Archive Page — Year Tabs and Month List

**Files:**

- Create: `src/components/YearTabs.tsx`
- Create: `src/components/MonthRow.tsx`
- Create: `src/routes/archive/index.tsx`

- [ ] **Step 1: Create the YearTabs component**

Create `src/components/YearTabs.tsx`:

```tsx
type YearTabsProps = {
  years: number[];
  activeYear: number;
  onSelect: (year: number) => void;
};

export function YearTabs({ years, activeYear, onSelect }: YearTabsProps) {
  return (
    <div className='flex flex-wrap gap-2'>
      {years.map((year) => (
        <button
          key={year}
          type='button'
          onClick={() => onSelect(year)}
          className={`pop rounded-xl border px-4 py-2 text-sm font-semibold liquid-blur transition hover:-translate-y-0.5 ${
            year === activeYear
              ? 'border-bittersweet/30 bg-bittersweet/50 text-white'
              : 'border-verdigris/20 bg-verdigris/20 text-white/70 hover:bg-verdigris/30 hover:text-white'
          }`}
        >
          {year}
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Create the MonthRow component**

Create `src/components/MonthRow.tsx`:

```tsx
import { Link } from '@tanstack/react-router';
import type { MonthEntry } from '#/types/photos';

type MonthRowProps = {
  year: number;
  entry: MonthEntry;
  isLatest: boolean;
};

export function MonthRow({ year, entry, isLatest }: MonthRowProps) {
  const previewPhotos = entry.photos.slice(0, 4);

  return (
    <Link
      to='/archive/$year/$month'
      params={{ year: String(year), month: entry.month }}
      className='glass-card glass-edge flex items-center gap-4 rounded-2xl p-4 no-underline'
    >
      <span
        className={`w-24 text-sm font-bold ${isLatest ? 'text-bittersweet' : 'text-white'}`}
      >
        {entry.label}
      </span>
      <span className='text-xs text-white/50'>
        {entry.count} photo{entry.count !== 1 ? 's' : ''}
      </span>
      <div className='ml-auto flex gap-1.5'>
        {previewPhotos.map((photo) => (
          <div
            key={photo.filename}
            className='h-8 w-8 overflow-hidden rounded-md'
          >
            <img
              src={photo.thumb}
              alt=''
              className='h-full w-full object-cover'
              loading='lazy'
            />
          </div>
        ))}
      </div>
    </Link>
  );
}
```

- [ ] **Step 3: Create the archive index route**

Create `src/routes/archive/index.tsx`:

```tsx
import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import manifest from '#/data/photos-manifest.json';
import type { PhotoManifest } from '#/types/photos';
import { YearTabs } from '#/components/YearTabs';
import { MonthRow } from '#/components/MonthRow';

const data = manifest as PhotoManifest;

export const Route = createFileRoute('/archive/')({ component: ArchivePage });

function ArchivePage() {
  const yearNumbers = data.years.map((y) => y.year);
  const [activeYear, setActiveYear] = useState(yearNumbers[0] ?? 0);
  const yearData = data.years.find((y) => y.year === activeYear);

  const isLatestYear = activeYear === yearNumbers[0];

  return (
    <main className='page-wrap px-4 pt-14 pb-8'>
      <section className='rise-in mb-8'>
        <p className='kicker mb-3'>Archive</p>
        <h1 className='display-title mb-6 text-4xl font-bold text-white sm:text-5xl'>
          Browse the collection
        </h1>
        <YearTabs
          years={yearNumbers}
          activeYear={activeYear}
          onSelect={setActiveYear}
        />
      </section>

      {yearData && (
        <section className='flex flex-col gap-3'>
          {yearData.months.map((entry, index) => (
            <MonthRow
              key={entry.month}
              year={activeYear}
              entry={entry}
              isLatest={isLatestYear && index === 0}
            />
          ))}
        </section>
      )}

      {!yearData && (
        <p className='text-white/50'>No photos found for this year.</p>
      )}
    </main>
  );
}
```

- [ ] **Step 4: Verify the build passes**

Run:

```bash
pnpm build
```

Expected: Clean build. The archive route should be included in the output.

- [ ] **Step 5: Commit**

```bash
git add src/components/YearTabs.tsx src/components/MonthRow.tsx src/routes/archive/index.tsx
git commit -m "feat: add archive page with year tabs and month list"
```

---

## Task 6: Photo Grid Component

**Files:**

- Create: `src/components/PhotoGrid.tsx`

- [ ] **Step 1: Create the PhotoGrid component**

Create `src/components/PhotoGrid.tsx`:

```tsx
import type { Photo } from '#/types/photos';

type PhotoGridProps = {
  photos: Photo[];
  onPhotoClick: (index: number) => void;
};

export function PhotoGrid({ photos, onPhotoClick }: PhotoGridProps) {
  return (
    <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4'>
      {photos.map((photo, index) => (
        <button
          key={photo.filename}
          type='button'
          onClick={() => onPhotoClick(index)}
          className='glass-edge group relative overflow-hidden rounded-xl border border-verdigris/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-bittersweet/60'
          style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
        >
          <img
            src={photo.thumb}
            alt={photo.filename}
            className='h-full w-full object-cover transition duration-300 group-hover:scale-105'
            loading='lazy'
            width={photo.width}
            height={photo.height}
          />
          <div className='pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100' />
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/PhotoGrid.tsx
git commit -m "feat: add responsive photo grid component"
```

---

## Task 7: Lightbox Component

**Files:**

- Create: `src/components/Lightbox.tsx`

- [ ] **Step 1: Create the Lightbox component**

Create `src/components/Lightbox.tsx`:

```tsx
import { useCallback, useEffect, useRef, useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Photo } from '#/types/photos';

type LightboxProps = {
  photos: Photo[];
  initialIndex: number;
  onClose: () => void;
};

export function Lightbox({ photos, initialIndex, onClose }: LightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isLoaded, setIsLoaded] = useState(false);
  const backdropRef = useRef<HTMLDivElement>(null);

  const photo = photos[currentIndex];
  const total = photos.length;

  const goNext = useCallback(() => {
    setIsLoaded(false);
    setCurrentIndex((i) => (i + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setIsLoaded(false);
    setCurrentIndex((i) => (i - 1 + total) % total);
  }, [total]);

  // Keyboard navigation
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, goNext, goPrev]);

  // Lock body scroll
  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, []);

  // Preload adjacent images
  useEffect(() => {
    const preload = (index: number) => {
      const img = new Image();
      img.src = photos[index].src;
    };
    preload((currentIndex + 1) % total);
    preload((currentIndex - 1 + total) % total);
  }, [currentIndex, photos, total]);

  function handleBackdropClick(e: React.MouseEvent) {
    if (e.target === backdropRef.current) onClose();
  }

  return (
    <div
      ref={backdropRef}
      onClick={handleBackdropClick}
      className='animate-in fade-in fixed inset-0 z-[100] flex items-center justify-center bg-black/85 liquid-blur duration-200'
      role='dialog'
      aria-modal='true'
      aria-label={`Photo ${currentIndex + 1} of ${total}`}
    >
      {/* Close button */}
      <button
        type='button'
        onClick={onClose}
        className='lightbox-nav-btn absolute top-4 right-4'
        aria-label='Close lightbox'
      >
        <X size={24} />
      </button>

      {/* Previous button */}
      {total > 1 && (
        <button
          type='button'
          onClick={goPrev}
          className='lightbox-nav-btn absolute top-1/2 left-4 -translate-y-1/2'
          aria-label='Previous photo'
        >
          <ChevronLeft size={24} />
        </button>
      )}

      {/* Photo */}
      <img
        key={photo.src}
        src={photo.src}
        alt={photo.filename}
        onLoad={() => setIsLoaded(true)}
        className={`max-h-[85vh] max-w-[90vw] object-contain transition-opacity duration-300 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Next button */}
      {total > 1 && (
        <button
          type='button'
          onClick={goNext}
          className='lightbox-nav-btn absolute top-1/2 right-4 -translate-y-1/2'
          aria-label='Next photo'
        >
          <ChevronRight size={24} />
        </button>
      )}

      {/* Info bar */}
      <div className='absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/12 px-4 py-1.5 text-sm text-white/70 liquid-blur'>
        {currentIndex + 1} of {total}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Add lightbox nav button styles to styles.css**

Add to the end of `src/styles.css` (before the closing `rise-in` animation):

```css
/* ── Lightbox ── */

.lightbox-nav-btn {
  z-index: 50;
  cursor: pointer;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.12);
  -webkit-backdrop-filter: blur(20px) saturate(1.5);
  backdrop-filter: blur(20px) saturate(1.5);
  padding: 0.5rem;
  color: white;
  transition: all 200ms ease;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.15);
  border: none;
}

.lightbox-nav-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  box-shadow:
    0 4px 16px -4px rgba(0, 0, 0, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.lightbox-nav-btn > * {
  stroke: var(--color-bittersweet);
}
```

- [ ] **Step 3: Verify the build passes**

Run:

```bash
pnpm build
```

- [ ] **Step 4: Commit**

```bash
git add src/components/Lightbox.tsx src/styles.css
git commit -m "feat: add lightbox component with keyboard nav and preloading"
```

---

## Task 8: Month Gallery Route

**Files:**

- Create: `src/routes/archive/$year.$month.tsx`

- [ ] **Step 1: Create the month gallery route**

Create `src/routes/archive/$year.$month.tsx`:

```tsx
import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import manifest from '#/data/photos-manifest.json';
import type { PhotoManifest } from '#/types/photos';
import { PhotoGrid } from '#/components/PhotoGrid';
import { Lightbox } from '#/components/Lightbox';

const data = manifest as PhotoManifest;

export const Route = createFileRoute('/archive/$year/$month')({
  component: MonthGallery,
  validateSearch: (search: Record<string, unknown>) => ({
    photo: typeof search.photo === 'number' ? search.photo : undefined
  })
});

function MonthGallery() {
  const { year, month } = Route.useParams();
  const { photo: initialPhoto } = Route.useSearch();

  const yearData = data.years.find((y) => y.year === Number(year));
  const monthData = yearData?.months.find((m) => m.month === month);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(
    initialPhoto ?? null
  );

  if (!monthData) {
    return (
      <main className='page-wrap px-4 py-12'>
        <section className='glass-card glass-edge rounded-2xl p-6 text-center sm:p-8'>
          <h1 className='display-title mb-3 text-3xl font-bold text-white'>
            Not found
          </h1>
          <p className='text-white/70'>
            No photos found for {month} {year}.
          </p>
          <Link
            to='/archive'
            className='pop mt-4 inline-block rounded-xl border border-verdigris/20 bg-verdigris/30 px-5 py-2.5 text-sm font-semibold text-white no-underline liquid-blur hover:-translate-y-0.5'
          >
            Back to Archive
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className='page-wrap px-4 pt-14 pb-8'>
      <section className='rise-in mb-8'>
        <Link
          to='/archive'
          className='kicker mb-3 inline-block no-underline hover:text-bittersweet'
        >
          &larr; Archive
        </Link>
        <h1 className='display-title mb-2 text-4xl font-bold text-white sm:text-5xl'>
          {monthData.label} {year}
        </h1>
        <p className='text-white/50'>
          {monthData.count} photo{monthData.count !== 1 ? 's' : ''}
        </p>
      </section>

      <PhotoGrid
        photos={monthData.photos}
        onPhotoClick={(index) => setLightboxIndex(index)}
      />

      {lightboxIndex !== null && (
        <Lightbox
          photos={monthData.photos}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </main>
  );
}
```

- [ ] **Step 2: Verify the build passes**

Run:

```bash
pnpm build
```

- [ ] **Step 3: Commit**

```bash
git add src/routes/archive/\$year.\$month.tsx
git commit -m "feat: add month gallery route with photo grid and lightbox"
```

---

## Task 9: Featured Strip and Home Page Update

**Files:**

- Create: `src/components/FeaturedStrip.tsx`
- Modify: `src/routes/index.tsx`

- [ ] **Step 1: Create the FeaturedStrip component**

Create `src/components/FeaturedStrip.tsx`:

```tsx
import { Link } from '@tanstack/react-router';
import type { Photo } from '#/types/photos';

type FeaturedStripProps = {
  photos: Photo[];
  year: number;
  month: string;
};

export function FeaturedStrip({ photos, year, month }: FeaturedStripProps) {
  const featured = photos.slice(0, 5);

  return (
    <div className='flex gap-3 overflow-x-auto pb-2'>
      {featured.map((photo, index) => (
        <Link
          key={photo.filename}
          to='/archive/$year/$month'
          params={{ year: String(year), month }}
          search={{ photo: index }}
          className='glass-edge flex-shrink-0 overflow-hidden rounded-xl border border-verdigris/15 no-underline transition hover:-translate-y-1'
        >
          <img
            src={photo.thumb}
            alt={photo.filename}
            className='h-40 w-auto object-cover sm:h-52'
            loading='lazy'
            width={photo.width}
            height={photo.height}
          />
        </Link>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Update the home page route**

Replace the contents of `src/routes/index.tsx`:

```tsx
import { createFileRoute, Link } from '@tanstack/react-router';
import manifest from '#/data/photos-manifest.json';
import type { PhotoManifest } from '#/types/photos';
import { FeaturedStrip } from '#/components/FeaturedStrip';

const data = manifest as PhotoManifest;

export const Route = createFileRoute('/')({ component: HomePage });

function HomePage() {
  const latestYear = data.years[0];
  const latestMonth = latestYear?.months[0];

  return (
    <main className='page-wrap px-4 pt-14 pb-8'>
      <section className='glass-card glass-edge rise-in relative overflow-hidden rounded-2xl px-6 py-10 sm:px-10 sm:py-14'>
        <div className='pointer-events-none absolute -top-24 -left-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(242,95,92,0.24),transparent_66%)]' />
        <div className='pointer-events-none absolute -right-20 -bottom-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(36,123,160,0.16),transparent_66%)]' />
        <p className='kicker mb-3'>Photography Portfolio</p>
        <h1 className='display-title mb-5 max-w-3xl text-4xl leading-[1.02] font-bold tracking-tight text-white sm:text-6xl'>
          Moments captured, stories told.
        </h1>
        <p className='mb-8 max-w-2xl text-base text-white/70 sm:text-lg'>
          A curated collection of work organized by month and year. Browse
          through the archive to explore each chapter.
        </p>
        <div className='flex flex-wrap gap-3'>
          <Link
            to='/archive'
            className='pop rounded-xl border border-bittersweet/20 bg-bittersweet/50 px-5 py-2.5 text-sm font-semibold text-white no-underline liquid-blur transition hover:-translate-y-0.5 hover:border-naples-yellow/20 hover:bg-naples-yellow/50'
          >
            Browse the Archive
          </Link>
          <Link
            to='/about'
            className='pop rounded-xl border border-verdigris/20 bg-verdigris/20 px-5 py-2.5 text-sm font-semibold text-white/80 no-underline liquid-blur transition hover:-translate-y-0.5 hover:bg-verdigris/30 hover:text-white'
          >
            About the Work
          </Link>
        </div>
      </section>

      {latestMonth && latestYear && (
        <section className='rise-in mt-10' style={{ animationDelay: '120ms' }}>
          <div className='mb-4 flex items-baseline justify-between'>
            <div>
              <p className='kicker mb-1'>Latest</p>
              <h2 className='display-title text-2xl font-bold text-white'>
                {latestMonth.label} {latestYear.year}
              </h2>
            </div>
            <Link
              to='/archive/$year/$month'
              params={{
                year: String(latestYear.year),
                month: latestMonth.month
              }}
              className='text-sm font-semibold text-verdigris no-underline hover:text-naples-yellow'
            >
              View all &rarr;
            </Link>
          </div>
          <FeaturedStrip
            photos={latestMonth.photos}
            year={latestYear.year}
            month={latestMonth.month}
          />
        </section>
      )}
    </main>
  );
}
```

- [ ] **Step 3: Verify the build passes**

Run:

```bash
pnpm build
```

- [ ] **Step 4: Commit**

```bash
git add src/components/FeaturedStrip.tsx src/routes/index.tsx
git commit -m "feat: add featured photo strip and update home page hero"
```

---

## Task 10: Contact Page and Server Function

**Files:**

- Create: `src/server/send-contact-email.ts`
- Create: `src/routes/contact.tsx`

- [ ] **Step 1: Create the server function for sending email**

Create `src/server/send-contact-email.ts`:

```ts
import { createServerFn } from '@tanstack/react-start';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

type ContactFormData = {
  name: string;
  email: string;
  message: string;
};

export const sendContactEmail = createServerFn({ method: 'POST' })
  .validator((data: unknown): ContactFormData => {
    const d = data as Record<string, unknown>;
    const name = String(d.name ?? '').trim();
    const email = String(d.email ?? '').trim();
    const message = String(d.message ?? '').trim();

    if (!name) throw new Error('Name is required');
    if (!email || !email.includes('@'))
      throw new Error('Valid email is required');
    if (!message) throw new Error('Message is required');

    return { name, email, message };
  })
  .handler(async ({ data }) => {
    const { name, email, message } = data;

    const { error } = await resend.emails.send({
      from: 'Portfolio Contact <onboarding@resend.dev>',
      to: process.env.CONTACT_EMAIL ?? 'hello@example.com',
      replyTo: email,
      subject: `Portfolio contact from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`
    });

    if (error) {
      throw new Error('Failed to send email. Please try again.');
    }

    return { success: true };
  });
```

- [ ] **Step 2: Create the contact page route**

Create `src/routes/contact.tsx`:

```tsx
import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Mail, Github, Instagram, ExternalLink } from 'lucide-react';
import { sendContactEmail } from '#/server/send-contact-email';

export const Route = createFileRoute('/contact')({ component: ContactPage });

type FormStatus = 'idle' | 'sending' | 'success' | 'error';

function ContactPage() {
  const [status, setStatus] = useState<FormStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('sending');
    setErrorMessage('');

    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const message = formData.get('message') as string;

    try {
      await sendContactEmail({ data: { name, email, message } });
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setErrorMessage(
        err instanceof Error ? err.message : 'Something went wrong.'
      );
    }
  }

  return (
    <main className='page-wrap px-4 pt-14 pb-8'>
      <section className='rise-in mb-8'>
        <p className='kicker mb-3'>Contact</p>
        <h1 className='display-title mb-3 text-4xl font-bold text-white sm:text-5xl'>
          Get in touch
        </h1>
      </section>

      <div className='grid gap-6 md:grid-cols-2'>
        {/* Info column */}
        <section
          className='glass-card glass-edge rise-in rounded-2xl p-6'
          style={{ animationDelay: '80ms' }}
        >
          <h2 className='mb-4 text-lg font-bold text-white'>Connect</h2>
          <p className='mb-6 text-sm text-white/70'>
            Available for collaboration, prints, and commissions. Feel free to
            reach out through any channel.
          </p>

          <div className='flex flex-col gap-3'>
            <a
              href='mailto:hello@example.com'
              className='flex items-center gap-3 rounded-xl border border-verdigris/15 bg-verdigris/10 p-3 text-sm text-white no-underline transition hover:bg-verdigris/20'
            >
              <Mail size={18} className='text-verdigris' />
              hello@example.com
            </a>
            <a
              href='https://instagram.com'
              target='_blank'
              rel='noreferrer'
              className='flex items-center gap-3 rounded-xl border border-verdigris/15 bg-verdigris/10 p-3 text-sm text-white no-underline transition hover:bg-verdigris/20'
            >
              <Instagram size={18} className='text-verdigris' />
              Instagram
              <ExternalLink size={14} className='ml-auto text-white/30' />
            </a>
            <a
              href='https://github.com'
              target='_blank'
              rel='noreferrer'
              className='flex items-center gap-3 rounded-xl border border-verdigris/15 bg-verdigris/10 p-3 text-sm text-white no-underline transition hover:bg-verdigris/20'
            >
              <Github size={18} className='text-verdigris' />
              GitHub
              <ExternalLink size={14} className='ml-auto text-white/30' />
            </a>
          </div>
        </section>

        {/* Form column */}
        <section
          className='glass-card glass-edge rise-in rounded-2xl p-6'
          style={{ animationDelay: '160ms' }}
        >
          {status === 'success' ? (
            <div className='flex flex-col items-center justify-center py-8 text-center'>
              <div className='mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-verdigris/20'>
                <Mail size={28} className='text-verdigris' />
              </div>
              <h2 className='mb-2 text-lg font-bold text-white'>
                Message sent
              </h2>
              <p className='text-sm text-white/70'>
                Thanks for reaching out. I'll get back to you soon.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
              <h2 className='mb-1 text-lg font-bold text-white'>
                Send a message
              </h2>

              <div>
                <label
                  htmlFor='name'
                  className='mb-1 block text-xs font-semibold text-white/60'
                >
                  Name
                </label>
                <input
                  id='name'
                  name='name'
                  type='text'
                  required
                  className='w-full rounded-xl border border-verdigris/20 bg-verdigris/10 px-4 py-2.5 text-sm text-white liquid-blur placeholder:text-white/30 focus:border-bittersweet/40 focus:outline-none'
                  placeholder='Your name'
                />
              </div>

              <div>
                <label
                  htmlFor='email'
                  className='mb-1 block text-xs font-semibold text-white/60'
                >
                  Email
                </label>
                <input
                  id='email'
                  name='email'
                  type='email'
                  required
                  className='w-full rounded-xl border border-verdigris/20 bg-verdigris/10 px-4 py-2.5 text-sm text-white liquid-blur placeholder:text-white/30 focus:border-bittersweet/40 focus:outline-none'
                  placeholder='you@example.com'
                />
              </div>

              <div>
                <label
                  htmlFor='message'
                  className='mb-1 block text-xs font-semibold text-white/60'
                >
                  Message
                </label>
                <textarea
                  id='message'
                  name='message'
                  required
                  rows={5}
                  className='w-full resize-none rounded-xl border border-verdigris/20 bg-verdigris/10 px-4 py-2.5 text-sm text-white liquid-blur placeholder:text-white/30 focus:border-bittersweet/40 focus:outline-none'
                  placeholder="What's on your mind?"
                />
              </div>

              {status === 'error' && (
                <p className='text-sm text-bittersweet'>{errorMessage}</p>
              )}

              <button
                type='submit'
                disabled={status === 'sending'}
                className='pop rounded-xl border border-bittersweet/20 bg-bittersweet/50 px-5 py-2.5 text-sm font-semibold text-white liquid-blur transition hover:-translate-y-0.5 hover:border-naples-yellow/20 hover:bg-naples-yellow/50 disabled:opacity-50 disabled:hover:translate-y-0'
              >
                {status === 'sending' ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
```

- [ ] **Step 3: Verify the build passes**

Run:

```bash
pnpm build
```

- [ ] **Step 4: Commit**

```bash
git add src/server/send-contact-email.ts src/routes/contact.tsx
git commit -m "feat: add contact page with form and Resend server function"
```

---

## Task 11: Update CLAUDE.md with Implementation Plan

**Files:**

- Modify: `CLAUDE.md`

- [ ] **Step 1: Replace the BOOTSTRAP section in CLAUDE.md**

Replace the entire block from `<!-- BOOTSTRAP: FIRST-RUN PLANNING -->` through
`<!-- END BOOTSTRAP -->` (lines 2-24) with:

```markdown
## Implementation Plan

**Architecture:** Fully static. Photos live at `public/photos/{year}/{month}/`.
A build-time script (`scripts/generate-manifest.mjs`) scans the tree, generates
WebP thumbnails via `sharp`, and writes `src/data/photos-manifest.json`. All
routes import the manifest directly — no database.

**Current state:** Glass aesthetic implemented (color palette, `liquid-blur`,
`glass-edge`, `pop`, `glass-card` utilities). TanStack Start scaffold with root
layout, Header, Footer, ThemeToggle.

**Key modules:**

- `scripts/generate-manifest.mjs` — scans photos, generates thumbs, writes
  manifest
- `src/types/photos.ts` — `Photo`, `MonthEntry`, `YearEntry`, `PhotoManifest`
  types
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

**Design spec:**
`docs/superpowers/specs/2026-03-28-photography-portfolio-design.md`
**Implementation plan:**
`docs/superpowers/plans/2026-03-28-photography-portfolio.md`
```

- [ ] **Step 2: Update the Architecture section**

Replace the entire Architecture section (from `## Architecture` through the end
of the file tree) with an architecture section that reflects the actual project:

```markdown
## Architecture

project-root/ ├── public/ │ ├── photos/ # Photo originals (committed) │ │ └──
{year}/{month}/ # e.g. 2025/march/*.jpg │ │ └── thumbs/ # Auto-generated WebP
thumbnails (gitignored) │ ├── favicon.ico │ └── robots.txt ├── scripts/ │ └──
generate-manifest.mjs # Build-time thumbnail + manifest generator ├── src/ │ ├──
components/ │ │ ├── Header.tsx # Glass nav bar with site links │ │ ├──
Footer.tsx # Glass footer │ │ ├── ThemeToggle.tsx # Light/dark/auto theme
switcher │ │ ├── Lightbox.tsx # Full-screen photo viewer overlay │ │ ├──
PhotoGrid.tsx # Responsive thumbnail grid │ │ ├── FeaturedStrip.tsx # Horizontal
latest photos strip │ │ ├── YearTabs.tsx # Year selector tabs │ │ └──
MonthRow.tsx # Archive month row with previews │ ├── data/ │ │ └──
photos-manifest.json # Auto-generated (gitignored) │ ├── routes/ │ │ ├──
__root.tsx # Root layout │ │ ├── index.tsx # Home — hero + featured strip │ │
├── about.tsx # About page │ │ ├── contact.tsx # Contact form + info │ │ └──
archive/ │ │ ├── index.tsx # Year tabs + month list │ │ └── $year.$month.tsx #
Month gallery + lightbox │ ├── server/ │ │ └── send-contact-email.ts # Resend
email server function │ ├── types/ │ │ └── photos.ts # Photo manifest type
definitions │ ├── router.tsx # TanStack Router setup │ └── styles.css # Global
styles + glass utilities ├── docs/ │ └── superpowers/ │ ├── specs/ # Design
specifications │ └── plans/ # Implementation plans ├── package.json ├──
tsconfig.json └── vite.config.ts
```

- [ ] **Step 3: Update the Additional Notes section**

Replace the `## Additional Notes` content with:

```markdown
## Additional Notes

- Adding photos: create `public/photos/{year}/{month}/` directories with image
  files, then run `pnpm dev` or `pnpm build` — thumbnails and manifest are
  auto-generated
- The `from` address in `send-contact-email.ts` uses `onboarding@resend.dev`
  (Resend's sandbox). Update to a verified domain for production.
- Set `RESEND_API_KEY` and `CONTACT_EMAIL` environment variables for the contact
  form to work
```

- [ ] **Step 4: Verify the build passes**

Run:

```bash
pnpm build
```

- [ ] **Step 5: Commit**

```bash
git add CLAUDE.md
git commit -m "docs: replace CLAUDE.md bootstrap section with implementation plan"
```
