import TiltCard from '@/components/ui/TiltCard';

import { Link } from '@tanstack/react-router';

import type { Photo } from '@/types/photos';

export interface FeaturedStripProps {
  month: string;
  photos: Photo[];
  year: number;
}

export default function FeaturedStrip({ month, photos, year }: FeaturedStripProps) {
  return (
    <div className='flex snap-x gap-3 overflow-x-auto px-1 pt-2 pb-4'>
      {photos.slice(0, 5).map((photo, index) => (
        <TiltCard key={photo.filename} className='shrink-0 snap-start rounded-xl' scale={1.035} tiltMax={10}>
          <Link
            to='/archive/$year/$month'
            params={{ month, year: String(year) }}
            search={{ photo: index }}
            aria-label={`Open ${photo.filename} in the ${month} ${year} gallery`}
            className='media-frame glass-edge block overflow-hidden rounded-xl border border-verdigris/15 bg-dark-purple/40 no-underline'
          >
            <img
              src={photo.thumb}
              alt={photo.filename}
              className='h-44 w-auto max-w-[78vw] object-cover sm:h-56'
              height={photo.height}
              loading='lazy'
              width={photo.width}
            />
          </Link>
        </TiltCard>
      ))}
    </div>
  );
}
