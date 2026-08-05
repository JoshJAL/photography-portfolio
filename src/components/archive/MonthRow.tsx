import TiltCard from '@/components/ui/TiltCard';

import { Link } from '@tanstack/react-router';

import type { MonthEntry } from '@/types/photos';

export interface MonthRowProps {
  entry: MonthEntry;
  isLatest: boolean;
  year: number;
}

export default function MonthRow({ entry, isLatest, year }: MonthRowProps) {
  return (
    <TiltCard className='rounded-2xl' innerClassName='rounded-2xl' scale={1.015} tiltMax={5}>
      <Link
        to='/archive/$year/$month'
        params={{ month: entry.month, year: String(year) }}
        search={{ photo: undefined }}
        className='pop glass-edge group flex min-h-24 items-center gap-4 overflow-hidden rounded-2xl border border-cerulean/20 bg-cerulean/25 p-4 text-white no-underline liquid-blur hover:bg-cerulean/35 hover:text-white sm:p-5'
      >
        <div className='min-w-0'>
          <p className={`font-display text-xl font-semibold ${isLatest ? 'text-bittersweet' : 'text-white'}`}>
            {entry.label}
          </p>
          <p className='mt-1 text-xs text-white/55'>
            {entry.count} photo{entry.count === 1 ? '' : 's'}
          </p>
        </div>
        <div className='ml-auto flex -space-x-2'>
          {entry.photos.slice(0, 4).map((photo) => (
            <span
              key={photo.filename}
              className='block size-11 overflow-hidden rounded-lg border-2 border-dark-purple/70 media-shadow transition-transform group-hover:-translate-y-1 sm:size-14'
            >
              <img
                src={photo.thumb}
                alt=''
                className='h-full w-full object-cover'
                height={photo.height}
                loading='lazy'
                width={photo.width}
              />
            </span>
          ))}
        </div>
      </Link>
    </TiltCard>
  );
}
