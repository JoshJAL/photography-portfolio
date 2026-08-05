import ArchivePage from '../-pages/ArchivePage';
import MonthGalleryPage from '../-pages/MonthGalleryPage';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter
} from '@tanstack/react-router';
import { describe, expect, it } from 'vitest';

const rootRoute = createRootRoute({ component: Outlet });
const archiveRoute = createRoute({
  component: Outlet,
  getParentRoute: () => rootRoute,
  path: 'archive'
});
const archiveYearRoute = createRoute({
  component: Outlet,
  getParentRoute: () => archiveRoute,
  path: '$year'
});
const archiveYearIndexRoute = createRoute({
  component: ArchiveYearTestPage,
  getParentRoute: () => archiveYearRoute,
  path: '/'
});
const archiveMonthRoute = createRoute({
  component: MonthGalleryPage,
  getParentRoute: () => archiveYearRoute,
  path: '$month',
  validateSearch: () => ({ photo: undefined as number | undefined })
});
const archiveRouteTree = rootRoute.addChildren([
  archiveRoute.addChildren([archiveYearRoute.addChildren([archiveYearIndexRoute, archiveMonthRoute])])
]);

function ArchiveYearTestPage() {
  const { year } = archiveYearRoute.useParams();

  return <ArchivePage requestedYear={year} />;
}

async function renderArchiveRoute(initialEntry: string) {
  const history = createMemoryHistory({ initialEntries: [initialEntry] });
  const router = createRouter({
    history,
    routeTree: archiveRouteTree,
    scrollRestoration: false
  });

  await router.load();
  render(<RouterProvider router={router} />);

  return { history, router };
}

describe('archive year route navigation', () => {
  it('preserves the selected year through a month visit and browser Back', async () => {
    const user = userEvent.setup();
    const { history } = await renderArchiveRoute('/archive/2026');

    await user.click(await screen.findByRole('link', { name: '2025' }));
    await waitFor(() => expect(history.location.pathname).toBe('/archive/2025'));

    await user.click(await screen.findByRole('link', { name: /December/ }));
    await waitFor(() => expect(history.location.pathname).toBe('/archive/2025/december'));

    expect(await screen.findByRole('link', { name: /2025 archive/i })).toHaveAttribute('href', '/archive/2025');

    history.back();
    await waitFor(() => expect(history.location.pathname).toBe('/archive/2025'));
    expect(await screen.findByRole('link', { name: '2025' })).toHaveAttribute('aria-current', 'page');
  });

  it('renders a known year with canonical controls', async () => {
    await renderArchiveRoute('/archive/2025');

    expect(await screen.findByRole('navigation', { name: 'Archive years' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '2025' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /December/ })).toBeInTheDocument();
  });

  it('keeps an unknown year URL and renders controls without an active item', async () => {
    const { history } = await renderArchiveRoute('/archive/not-a-year');

    expect(await screen.findByText('No photos found for this year.')).toBeInTheDocument();
    expect(history.location.pathname).toBe('/archive/not-a-year');
    expect(screen.getByRole('navigation', { name: 'Archive years' })).toBeInTheDocument();
    expect(screen.getAllByRole('link').every((link) => !link.hasAttribute('aria-current'))).toBe(true);
  });

  it('returns a missing month to its valid year archive', async () => {
    await renderArchiveRoute('/archive/2025/not-a-month');

    expect(await screen.findByRole('link', { name: 'Back to 2025 archive' })).toHaveAttribute('href', '/archive/2025');
  });

  it('returns an invalid year and month to the archive entry route', async () => {
    await renderArchiveRoute('/archive/not-a-year/not-a-month');

    expect(await screen.findByRole('link', { name: 'Back to archive' })).toHaveAttribute('href', '/archive');
  });
});
