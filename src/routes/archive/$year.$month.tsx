import MonthGalleryPage from '../-pages/MonthGalleryPage';

import { createFileRoute } from '@tanstack/react-router';

function parsePhotoSearch(value: unknown): number | undefined {
  const parsed = typeof value === 'number' ? value : typeof value === 'string' && value.trim() ? Number(value) : NaN;
  return Number.isFinite(parsed) && Number.isInteger(parsed) ? parsed : undefined;
}

export const Route = createFileRoute('/archive/$year/$month')({
  component: MonthGalleryPage,
  validateSearch: (search: Record<string, unknown>) => ({ photo: parsePhotoSearch(search.photo) })
});
