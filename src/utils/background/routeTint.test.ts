import { describe, expect, it } from 'vitest';

import { getRouteTint } from './routeTint';

describe('getRouteTint', () => {
  it.each([
    ['/archive', '#247ba0'],
    ['/archive/2026/july', '#247ba0'],
    ['/about', '#ddbea8'],
    ['/contact', '#f3dfc1']
  ])('maps %s to its section tint', (pathname, tint) => {
    expect(getRouteTint(pathname)).toBe(tint);
  });

  it.each(['/', '/work', '/archived', '/about-me', '/contacted'])(
    'uses the mixed-palette fallback for %s',
    (pathname) => {
      expect(getRouteTint(pathname)).toBeNull();
    }
  );
});
