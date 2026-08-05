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
  return entries.filter((f) => !f.startsWith('.') && IMAGE_EXTENSIONS.has(extname(f).toLowerCase()));
}

async function generateThumbnail(srcPath, thumbPath) {
  const meta = await sharp(srcPath).metadata();
  const longestEdge = Math.max(meta.width ?? 0, meta.height ?? 0);
  const scale = longestEdge > THUMB_SIZE ? THUMB_SIZE / longestEdge : 1;

  await sharp(srcPath)
    .resize(Math.round((meta.width ?? 0) * scale), Math.round((meta.height ?? 0) * scale), { fit: 'inside' })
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
    months.sort((a, b) => MONTH_ORDER.indexOf(b.month) - MONTH_ORDER.indexOf(a.month));

    if (months.length > 0) {
      years.push({ year: yearNum, months });
    }
  }

  await mkdir('src/data', { recursive: true });
  await writeFile(MANIFEST_PATH, JSON.stringify({ years }, null, '\t'));
  const totalPhotos = years.reduce((sum, y) => sum + y.months.reduce((s, m) => s + m.count, 0), 0);
  console.log(`Manifest written: ${years.length} year(s), ${totalPhotos} photo(s)`);
}

main().catch((err) => {
  console.error('Manifest generation failed:', err);
  process.exit(1);
});
