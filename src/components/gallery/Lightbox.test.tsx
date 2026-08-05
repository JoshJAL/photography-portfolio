import Lightbox from './Lightbox';

import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { Photo } from '@/types/photos';

const PHOTOS: Photo[] = [
  { filename: 'one.jpeg', height: 800, src: '/one.jpeg', thumb: '/one.webp', width: 1200 },
  { filename: 'two.jpeg', height: 1200, src: '/two.jpeg', thumb: '/two.webp', width: 800 },
  { filename: 'three.jpeg', height: 900, src: '/three.jpeg', thumb: '/three.webp', width: 900 }
];

describe('Lightbox', () => {
  it('clamps an invalid initial index before opening', () => {
    const { unmount } = render(<Lightbox initialIndex={99} onClose={vi.fn()} photos={PHOTOS} />);

    expect(screen.getByRole('dialog', { name: 'Photo 3 of 3' })).toHaveAttribute('open');
    expect(screen.getByRole('img', { name: 'three.jpeg' })).toHaveAttribute('src', '/three.jpeg');
    expect(screen.getByText('3 of 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close lightbox' })).toHaveFocus();

    unmount();
    render(<Lightbox initialIndex={-12} onClose={vi.fn()} photos={PHOTOS} />);
    expect(screen.getByRole('dialog', { name: 'Photo 1 of 3' })).toHaveAttribute('open');
    expect(screen.getByRole('img', { name: 'one.jpeg' })).toHaveAttribute('src', '/one.jpeg');
  });

  it('wraps next and previous navigation and supports arrow keys', async () => {
    const user = userEvent.setup();
    render(<Lightbox initialIndex={2} onClose={vi.fn()} photos={PHOTOS} />);

    await user.click(screen.getByRole('button', { name: 'Next photo' }));
    expect(screen.getByRole('img', { name: 'one.jpeg' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Previous photo' }));
    expect(screen.getByRole('img', { name: 'three.jpeg' })).toBeInTheDocument();

    fireEvent.keyDown(screen.getByRole('button', { name: 'Next photo' }), { key: 'ArrowRight' });
    expect(screen.getByRole('img', { name: 'one.jpeg' })).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole('button', { name: 'Previous photo' }), { key: 'ArrowLeft' });
    expect(screen.getByRole('img', { name: 'three.jpeg' })).toBeInTheDocument();
  });

  it('closes through cancel, the close button, and a backdrop click', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<Lightbox initialIndex={0} onClose={onClose} photos={PHOTOS} />);
    const dialog = screen.getByRole('dialog');

    const cancelEvent = new Event('cancel', { bubbles: false, cancelable: true });
    dialog.dispatchEvent(cancelEvent);
    expect(cancelEvent.defaultPrevented).toBe(true);
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Close lightbox' }));
    expect(onClose).toHaveBeenCalledTimes(2);

    fireEvent.click(screen.getByRole('button', { name: 'Close lightbox backdrop', hidden: true }));
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('restores body scrolling during cleanup', () => {
    document.body.style.overflow = 'clip';
    const { unmount } = render(<Lightbox initialIndex={0} onClose={vi.fn()} photos={PHOTOS} />);

    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('clip');
  });

  it('preloads both adjacent originals', () => {
    const preloadedSources: string[] = [];
    class PreloadImage {
      set src(source: string) {
        preloadedSources.push(source);
      }
    }
    vi.stubGlobal('Image', PreloadImage);

    render(<Lightbox initialIndex={1} onClose={vi.fn()} photos={PHOTOS} />);
    expect(preloadedSources).toEqual(['/three.jpeg', '/one.jpeg']);
  });
});
