import Lightbox from '@/components/gallery/Lightbox';
import { clampPhotoIndex } from '@/components/gallery/lightboxState';
import PhotoGrid from '@/components/gallery/PhotoGrid';
import GlassButtonLink from '@/components/ui/GlassButtonLink';
import GlassPanel from '@/components/ui/GlassPanel';
import SectionHeading from '@/components/ui/SectionHeading';
import manifest from '@/data/photos-manifest.json';
import { selectArchiveYear } from '@/utils/archiveYears';

import { useState } from 'react';

import { Link, useParams, useSearch } from '@tanstack/react-router';

import type { PhotoManifest } from '@/types/photos';

const data = manifest as PhotoManifest;

export default function MonthGalleryPage() {
  const { month, year } = useParams({ from: '/archive/$year/$month' });
  const { photo: initialPhoto } = useSearch({ from: '/archive/$year/$month' });
  const yearData = selectArchiveYear(data.years, year);
  const monthData = yearData?.months.find((entry) => entry.month === month);
  const initialLightboxIndex =
    initialPhoto === undefined || !monthData ? null : clampPhotoIndex(initialPhoto, monthData.photos.length);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(initialLightboxIndex);

  if (!yearData || !monthData) {
    return (
      <article className='rise-in'>
        <GlassPanel tint='neutral' className='mx-auto max-w-2xl space-y-4 text-center'>
          <h1>Collection not found</h1>
          <p className='text-white/70'>
            No photos were found for {month} {year}.
          </p>
          {yearData ? (
            <GlassButtonLink to='/archive/$year' params={{ year: String(yearData.year) }} fit variant='color-swap'>
              Back to {yearData.year} archive
            </GlassButtonLink>
          ) : (
            <GlassButtonLink to='/archive' fit variant='color-swap'>
              Back to archive
            </GlassButtonLink>
          )}
        </GlassPanel>
      </article>
    );
  }

  return (
    <article className='rise-in'>
      <section className='gap-4'>
        <Link
          to='/archive/$year'
          params={{ year: String(yearData.year) }}
          className='gradient-underline w-fit text-sm font-semibold text-champagne no-underline'
        >
          <span aria-hidden='true'>&larr;</span> {yearData.year} archive
        </Link>
        <SectionHeading as='h1' eyebrow={`${monthData.count} photo${monthData.count === 1 ? '' : 's'}`}>
          {monthData.label} {year}
        </SectionHeading>
      </section>

      <section aria-label={`${monthData.label} ${year} photographs`}>
        <PhotoGrid photos={monthData.photos} onPhotoClick={setLightboxIndex} />
      </section>

      {lightboxIndex !== null ? (
        <Lightbox photos={monthData.photos} initialIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} />
      ) : null}
    </article>
  );
}
