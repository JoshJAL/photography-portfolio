import { execFile } from 'node:child_process';
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';

import { beforeAll, describe, expect, it } from 'vitest';

import type { PhotoManifest } from '../src/types/photos';

const execFileAsync = promisify(execFile);
const PROJECT_ROOT = process.cwd();
const MANIFEST_PATH = join(PROJECT_ROOT, 'src/data/photos-manifest.json');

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
] as const;

let manifest: PhotoManifest;

beforeAll(async () => {
  await execFileAsync(process.execPath, ['scripts/generate-manifest.mjs'], {
    cwd: PROJECT_ROOT,
    maxBuffer: 10 * 1024 * 1024,
    timeout: 120_000
  });

  manifest = JSON.parse(await readFile(MANIFEST_PATH, 'utf8')) as PhotoManifest;
}, 120_000);

describe('generated photo manifest', () => {
  it('keeps years and recognized months in newest-first order', () => {
    const years = manifest.years.map(({ year }) => year);
    expect(years).toEqual([...years].sort((first, second) => second - first));

    for (const year of manifest.years) {
      const monthIndexes = year.months.map(({ month }) => MONTH_ORDER.indexOf(month as (typeof MONTH_ORDER)[number]));
      expect(monthIndexes).toEqual([...monthIndexes].sort((first, second) => second - first));
    }
  });

  it('has consistent counts, dimensions, and unique source URLs', () => {
    const months = manifest.years.flatMap((year) => year.months);
    const photos = months.flatMap((month) => month.photos);

    expect(photos.length).toBeGreaterThan(0);

    for (const month of months) {
      expect(month.count).toBe(month.photos.length);
    }

    for (const photo of photos) {
      expect(photo.width).toBeGreaterThan(0);
      expect(photo.height).toBeGreaterThan(0);
    }

    expect(new Set(photos.map((photo) => photo.src)).size).toBe(photos.length);
  });

  it('references an existing original and thumbnail for every photo', async () => {
    const photos = manifest.years.flatMap((year) => year.months.flatMap((month) => month.photos));
    const assetUrls = photos.flatMap((photo) => [photo.src, photo.thumb]);

    const assetStats = await Promise.all(
      assetUrls.map((assetUrl) => stat(join(PROJECT_ROOT, 'public', assetUrl.replace(/^\/+/, ''))))
    );

    expect(assetStats.every((assetStat) => assetStat.isFile())).toBe(true);
  });
});
