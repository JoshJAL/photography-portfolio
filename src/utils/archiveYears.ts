import type { YearEntry } from '@/types/photos';

export function selectNewestArchiveYear(years: readonly YearEntry[]): number | undefined {
  return years[0]?.year;
}

export function selectArchiveYear(years: readonly YearEntry[], routeYear: string): YearEntry | undefined {
  return years.find((entry) => String(entry.year) === routeYear);
}
