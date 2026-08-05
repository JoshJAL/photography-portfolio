import TiltCard from '@/components/ui/TiltCard';

import type { Photo } from '@/types/photos';

export interface PhotoTileProps {
  onActivate: () => void;
  photo: Photo;
}

export default function PhotoTile({ onActivate, photo }: PhotoTileProps) {
  return (
    <TiltCard className='rounded-xl' innerClassName='overflow-hidden rounded-xl' scale={1.025} tiltMax={8}>
      <button
        type='button'
        aria-label={`Open ${photo.filename}`}
        className='media-frame glass-edge group relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-verdigris/15 bg-dark-purple/40 p-0'
        onClick={onActivate}
        style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
      >
        <img
          src={photo.thumb}
          alt={photo.filename}
          className='h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.02] group-hover:saturate-110'
          height={photo.height}
          loading='lazy'
          width={photo.width}
        />
      </button>
    </TiltCard>
  );
}
