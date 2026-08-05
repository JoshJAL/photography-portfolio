import ArchiveIndexPage from '../-pages/ArchiveIndexPage';

import manifest from '@/data/photos-manifest.json';
import { selectNewestArchiveYear } from '@/utils/archiveYears';

import { createFileRoute, redirect } from '@tanstack/react-router';

import type { PhotoManifest } from '@/types/photos';

const data = manifest as PhotoManifest;

export const Route = createFileRoute('/archive/')({
  beforeLoad: () => {
    const newestYear = selectNewestArchiveYear(data.years);

    if (newestYear !== undefined) {
      throw redirect({
        to: '/archive/$year',
        params: { year: String(newestYear) },
        replace: true
      });
    }
  },
  component: ArchiveIndexPage
});
