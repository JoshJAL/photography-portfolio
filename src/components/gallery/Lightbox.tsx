import { clampPhotoIndex, getNextPhotoIndex, getPreviousPhotoIndex } from './lightboxState';

import { useEffect, useRef, useState } from 'react';

import { ChevronLeft, ChevronRight, X } from 'lucide-react';

import type { Photo } from '@/types/photos';

export interface LightboxProps {
  initialIndex: number;
  onClose: () => void;
  photos: Photo[];
}

export default function Lightbox({ initialIndex, onClose, photos }: LightboxProps) {
  const total = photos.length;
  const [currentIndex, setCurrentIndex] = useState(() => clampPhotoIndex(initialIndex, total));
  const [isLoaded, setIsLoaded] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const photo = photos[currentIndex];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (!dialog.open) dialog.showModal();
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = originalOverflow;
      if (dialog.open) dialog.close();
    };
  }, []);

  useEffect(() => {
    if (total < 2) return;

    const nextImage = new Image();
    nextImage.src = photos[getNextPhotoIndex(currentIndex, total)].src;
    const previousImage = new Image();
    previousImage.src = photos[getPreviousPhotoIndex(currentIndex, total)].src;
  }, [currentIndex, photos, total]);

  if (!photo) return null;

  const goNext = () => {
    setIsLoaded(false);
    setCurrentIndex((index) => getNextPhotoIndex(index, total));
  };

  const goPrevious = () => {
    setIsLoaded(false);
    setCurrentIndex((index) => getPreviousPhotoIndex(index, total));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goNext();
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goPrevious();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label={`Photo ${currentIndex + 1} of ${total}`}
      className='lightbox-dialog'
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div
        className='pointer-events-none relative z-10 flex h-full w-full items-center justify-center p-4 sm:p-8'
        onKeyDown={handleKeyDown}
      >
        <button
          type='button'
          aria-label='Close lightbox backdrop'
          className='pointer-events-auto absolute inset-0 z-0 cursor-zoom-out border-0 bg-transparent p-0'
          onClick={onClose}
          tabIndex={-1}
        />
        <button
          ref={closeButtonRef}
          type='button'
          aria-label='Close lightbox'
          className='lightbox-nav-button pointer-events-auto absolute top-4 right-4 z-20'
          onClick={onClose}
        >
          <X aria-hidden='true' className='size-6' />
        </button>

        {total > 1 ? (
          <button
            type='button'
            aria-label='Previous photo'
            className='lightbox-nav-button pointer-events-auto absolute top-1/2 left-3 z-20 -translate-y-1/2 sm:left-5'
            onClick={goPrevious}
          >
            <ChevronLeft aria-hidden='true' className='size-6' />
          </button>
        ) : null}

        <img
          key={photo.src}
          src={photo.src}
          alt={photo.filename}
          className={`pointer-events-auto relative z-10 max-h-[85dvh] max-w-[88vw] object-contain media-shadow transition-opacity duration-300 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          height={photo.height}
          onLoad={() => setIsLoaded(true)}
          width={photo.width}
        />

        {total > 1 ? (
          <button
            type='button'
            aria-label='Next photo'
            className='lightbox-nav-button pointer-events-auto absolute top-1/2 right-3 z-20 -translate-y-1/2 sm:right-5'
            onClick={goNext}
          >
            <ChevronRight aria-hidden='true' className='size-6' />
          </button>
        ) : null}

        <p className='pointer-events-auto absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-dark-purple/55 px-4 py-1.5 text-sm text-white/75 liquid-blur'>
          {currentIndex + 1} of {total}
        </p>
      </div>
    </dialog>
  );
}
