import FeaturedStrip from '@/components/gallery/FeaturedStrip';
import GlassButtonLink from '@/components/ui/GlassButtonLink';
import GlassPanel from '@/components/ui/GlassPanel';
import SectionHeading from '@/components/ui/SectionHeading';
import manifest from '@/data/photos-manifest.json';

import { Link } from '@tanstack/react-router';

import type { PhotoManifest } from '@/types/photos';

const data = manifest as PhotoManifest;

export default function HomePage() {
  const latestYear = data.years[0];
  const latestMonth = latestYear?.months[0];

  return (
    <article>
      <section className='rise-in gap-7 pt-3'>
        <SectionHeading as='h1' eyebrow='Photography portfolio'>
          Moments captured,
          <span className='block bg-linear-to-r from-naples-yellow via-champagne to-bittersweet bg-clip-text text-transparent'>
            stories told.
          </span>
        </SectionHeading>
        <GlassPanel tint='caribbean' className='max-w-3xl space-y-6'>
          <p className='max-w-2xl text-base leading-8 text-white/80 sm:text-lg'>
            A curated collection of work organized by month and year. Browse through the archive to explore each
            chapter.
          </p>
          <div className='flex flex-wrap gap-3'>
            <GlassButtonLink to='/archive' fit variant='color-swap-2'>
              Browse the archive
            </GlassButtonLink>
            <GlassButtonLink to='/about' fit variant='default'>
              About the work
            </GlassButtonLink>
          </div>
        </GlassPanel>
      </section>

      {latestMonth && latestYear ? (
        <section className='rise-in gap-4' style={{ animationDelay: '120ms' }}>
          <div className='flex flex-wrap items-end justify-between gap-4'>
            <SectionHeading eyebrow='Latest'>
              {latestMonth.label} {latestYear.year}
            </SectionHeading>
            <Link
              to='/archive/$year/$month'
              params={{ month: latestMonth.month, year: String(latestYear.year) }}
              search={{ photo: undefined }}
              className='gradient-underline text-sm font-semibold text-champagne no-underline'
            >
              View all <span aria-hidden='true'>&rarr;</span>
            </Link>
          </div>
          <FeaturedStrip photos={latestMonth.photos} year={latestYear.year} month={latestMonth.month} />
        </section>
      ) : null}
    </article>
  );
}
