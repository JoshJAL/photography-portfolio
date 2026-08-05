import TiltCard from './TiltCard';

import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

function createMediaQuery(matches: boolean): MediaQueryList {
  return {
    addEventListener: vi.fn(),
    addListener: vi.fn(),
    dispatchEvent: vi.fn(),
    matches,
    media: '(prefers-reduced-motion: reduce)',
    onchange: null,
    removeEventListener: vi.fn(),
    removeListener: vi.fn()
  };
}

describe('TiltCard', () => {
  it('inherits the outer radius through the inner wrapper and glare', () => {
    const { container } = render(
      <TiltCard className='rounded-2xl'>
        <span>Rounded photograph</span>
      </TiltCard>
    );
    const outer = container.firstElementChild as HTMLDivElement;
    const inner = outer.firstElementChild as HTMLDivElement;
    const glare = inner.lastElementChild as HTMLDivElement;

    expect(outer).toHaveClass('rounded-2xl');
    expect(inner.style.borderRadius).toBe('inherit');
    expect(glare.style.borderRadius).toBe('inherit');
  });

  it('animates, resets, and removes temporary will-change', () => {
    vi.useFakeTimers();
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      callback(0);
      return 1;
    });
    const { container } = render(
      <TiltCard innerClassName='test-inner'>
        <span>Photograph</span>
      </TiltCard>
    );
    const outer = container.firstElementChild as HTMLDivElement;
    const inner = outer.firstElementChild as HTMLDivElement;
    vi.spyOn(outer, 'getBoundingClientRect').mockReturnValue({
      bottom: 100,
      height: 100,
      left: 0,
      right: 200,
      toJSON: () => ({}),
      top: 0,
      width: 200,
      x: 0,
      y: 0
    });

    fireEvent.mouseEnter(outer);
    fireEvent.mouseMove(outer, { clientX: 150, clientY: 25 });
    expect(inner.style.willChange).toBe('transform');
    expect(inner.style.transform).toContain('rotateX(5deg) rotateY(5deg)');

    fireEvent.mouseLeave(outer);
    expect(inner.style.transform).toBe('rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    vi.advanceTimersByTime(650);
    expect(inner.style.willChange).toBe('');
  });

  it('does not tilt when reduced motion is requested', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue(createMediaQuery(true));
    const { container } = render(
      <TiltCard>
        <span>Still photograph</span>
      </TiltCard>
    );
    const outer = container.firstElementChild as HTMLDivElement;
    const inner = outer.firstElementChild as HTMLDivElement;

    fireEvent.mouseEnter(outer);
    fireEvent.mouseMove(outer, { clientX: 100, clientY: 50 });
    expect(inner.style.willChange).toBe('');
    expect(inner.style.transform).toBe('');
  });

  it('removes temporary will-change during cleanup', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue(createMediaQuery(false));
    const cancelFrame = vi.spyOn(window, 'cancelAnimationFrame');
    const { container, unmount } = render(
      <TiltCard>
        <span>Cleanup photograph</span>
      </TiltCard>
    );
    const outer = container.firstElementChild as HTMLDivElement;
    const inner = outer.firstElementChild as HTMLDivElement;

    fireEvent.mouseEnter(outer);
    fireEvent.mouseMove(outer, { clientX: 10, clientY: 10 });
    expect(inner.style.willChange).toBe('transform');

    cancelFrame.mockClear();
    unmount();
    expect(cancelFrame).toHaveBeenCalled();
    expect(inner.style.willChange).toBe('');
  });
});
