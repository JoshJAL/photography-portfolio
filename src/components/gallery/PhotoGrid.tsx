import PhotoTile from './PhotoTile';

import type { Photo } from '@/types/photos';

export interface PhotoGridProps {
  onPhotoClick: (index: number) => void;
  photos: Photo[];
}

export default function PhotoGrid({ onPhotoClick, photos }: PhotoGridProps) {
  return (
    <div className='grid grid-cols-2 items-start gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4'>
      {photos.map((photo, index) => (
        <PhotoTile key={photo.filename} photo={photo} onActivate={() => onPhotoClick(index)} />
      ))}
    </div>
  );
}
