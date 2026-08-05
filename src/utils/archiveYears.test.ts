import { describe, expect, it } from 'vitest';

import { selectArchiveYear, selectNewestArchiveYear } from './archiveYears';

import type { YearEntry } from '@/types/photos';

const YEARS: YearEntry[] = [
  { months: [], year: 2026 },
  { months: [], year: 2025 }
];

describe('archive year selectors', () => {
  it('selects the first manifest entry as the newest year', () => {
    expect(selectNewestArchiveYear(YEARS)).toBe(2026);
  });

  it('returns undefined for an empty manifest', () => {
    expect(selectNewestArchiveYear([])).toBeUndefined();
  });

  it('matches a canonical route value exactly', () => {
    expect(selectArchiveYear(YEARS, '2025')).toBe(YEARS[1]);
    expect(selectArchiveYear(YEARS, '2026')).toBe(YEARS[0]);
  });

  it.each(['', ' 2026', '02026', '2026.0', '2026photos', '2024'])(
    'rejects the malformed, noncanonical, or unavailable value %j',
    (routeYear) => {
      expect(selectArchiveYear(YEARS, routeYear)).toBeUndefined();
    }
  );
});
