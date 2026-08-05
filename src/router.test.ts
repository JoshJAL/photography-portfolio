import { routeTree } from './routeTree.gen';

import { describe, expect, it } from 'vitest';

import { getRouter } from './router';

import { createMemoryHistory, createRouter as createTanStackRouter } from '@tanstack/react-router';

function normalizePublicPath(path: string): string {
  return path === '/' ? path : path.replace(/\/$/, '');
}

describe('application router', () => {
  it('registers every public route', () => {
    const router = getRouter();
    const publicPaths = Object.values(router.routesById)
      .filter((route) => route.id !== '__root__')
      .map((route) => normalizePublicPath(route.fullPath))
      .sort();

    expect(publicPaths).toEqual([
      '/',
      '/about',
      '/archive',
      '/archive/$year',
      '/archive/$year',
      '/archive/$year/$month',
      '/contact'
    ]);
  });

  it('replace-redirects the archive entry route to the newest manifest year', async () => {
    const history = createMemoryHistory({ initialEntries: ['/before-archive', '/archive'] });
    const router = createTanStackRouter({
      history,
      isServer: false,
      routeTree,
      scrollRestoration: false
    });

    await router.load();

    expect(history.location.pathname).toBe('/archive/2026');
    expect(history.length).toBe(2);

    history.back();
    expect(history.location.pathname).toBe('/before-archive');
  });

  it('preserves the existing photo search validation on month routes', async () => {
    const history = createMemoryHistory({ initialEntries: ['/archive/2025/december?photo=2'] });
    const router = createTanStackRouter({
      history,
      isServer: false,
      routeTree,
      scrollRestoration: false
    });

    await router.load();

    expect(router.state.matches.at(-1)?.search).toMatchObject({ photo: 2 });
  });
});
