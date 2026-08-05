import AmbientBackground from './AmbientBackground';

import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@tanstack/react-router', () => ({
  useRouterState: ({ select }: { select: (state: { location: { pathname: string } }) => string }) =>
    select({ location: { pathname: '/archive' } })
}));

vi.mock('./BokehCanvas', () => ({
  default: ({ surgeToken, tint }: { surgeToken: string; tint: string | null }) => (
    <canvas data-testid='bokeh-canvas' data-surge-token={surgeToken} data-tint={tint ?? 'mixed'} />
  )
}));

function createMediaQuery(query: string, matches: boolean): MediaQueryList {
  return {
    addEventListener: vi.fn(),
    addListener: vi.fn(),
    dispatchEvent: vi.fn(),
    matches,
    media: query,
    onchange: null,
    removeEventListener: vi.fn(),
    removeListener: vi.fn()
  };
}

describe('AmbientBackground', () => {
  it('keeps the static fallback and idle-loads the route-tinted canvas', async () => {
    const { container } = render(<AmbientBackground />);

    const canvas = await screen.findByTestId('bokeh-canvas');
    expect(canvas).toHaveAttribute('data-surge-token', '/archive');
    expect(canvas).toHaveAttribute('data-tint', '#247ba0');
    expect(container.querySelectorAll('.blur-2xl')).toHaveLength(7);
  });

  it('never mounts WebGL when reduced motion is requested', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((query) =>
      createMediaQuery(query, query === '(prefers-reduced-motion: reduce)')
    );

    const { container } = render(<AmbientBackground />);
    await act(async () => Promise.resolve());

    expect(screen.queryByTestId('bokeh-canvas')).not.toBeInTheDocument();
    expect(container.querySelectorAll('.blur-2xl')).toHaveLength(7);
  });
});
