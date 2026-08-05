import YearTabs from './YearTabs';

import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@tanstack/react-router', async () => {
  const React = await import('react');

  return {
    Link: ({
      params,
      to,
      ...linkProps
    }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { params: { year: string }; to: string }) =>
      React.createElement('a', { ...linkProps, href: to.replace('$year', params.year) })
  };
});

describe('YearTabs', () => {
  it('renders canonical year links and identifies the current page', () => {
    render(<YearTabs activeYear={2025} years={[2026, 2025]} />);

    const navigation = screen.getByRole('navigation', { name: 'Archive years' });
    const newestYear = within(navigation).getByRole('link', { name: '2026' });
    const activeYear = within(navigation).getByRole('link', { name: '2025' });

    expect(newestYear).toHaveAttribute('href', '/archive/2026');
    expect(newestYear).not.toHaveAttribute('aria-current');
    expect(activeYear).toHaveAttribute('href', '/archive/2025');
    expect(activeYear).toHaveAttribute('aria-current', 'page');
  });

  it('leaves every year inactive when the requested year is unavailable', () => {
    render(<YearTabs years={[2026, 2025]} />);

    expect(screen.getAllByRole('link')).toHaveLength(2);
    expect(screen.getAllByRole('link').every((link) => !link.hasAttribute('aria-current'))).toBe(true);
  });
});
