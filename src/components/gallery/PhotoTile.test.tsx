import PhotoTile from './PhotoTile';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { Photo } from '@/types/photos';

const PHOTO: Photo = {
  filename: 'frame-001.jpeg',
  height: 800,
  src: '/photos/2026/july/frame-001.jpeg',
  thumb: '/photos/2026/july/thumbs/frame-001.webp',
  width: 1200
};

describe('PhotoTile', () => {
  it('uses native button semantics and a dimensioned image', async () => {
    const onActivate = vi.fn();
    const user = userEvent.setup();
    render(<PhotoTile onActivate={onActivate} photo={PHOTO} />);

    const button = screen.getByRole('button', { name: 'Open frame-001.jpeg' });
    const image = screen.getByRole('img', { name: 'frame-001.jpeg' });

    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveStyle({ aspectRatio: '1200 / 800' });
    expect(image).toHaveAttribute('height', '800');
    expect(image).toHaveAttribute('width', '1200');
    expect(image).toHaveAttribute('loading', 'lazy');

    button.focus();
    await user.keyboard('{Enter}');
    expect(onActivate).toHaveBeenCalledOnce();
  });
});
