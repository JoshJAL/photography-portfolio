import MobileMenu from './MobileMenu';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@tanstack/react-router', async () => {
  const React = await import('react');

  return {
    Link: ({ to, ...linkProps }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) =>
      React.createElement('a', { ...linkProps, href: to })
  };
});

describe('MobileMenu', () => {
  it('exposes a labelled trigger and keyboard-navigable destinations', async () => {
    const user = userEvent.setup();
    render(<MobileMenu />);

    const trigger = screen.getByRole('button', { name: 'Open navigation menu' });
    trigger.focus();
    await user.keyboard('{Enter}');

    expect(await screen.findByRole('menuitem', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('menuitem', { name: 'Archive' })).toHaveAttribute('href', '/archive');
    expect(screen.getByRole('menuitem', { name: 'About' })).toHaveAttribute('href', '/about');
    expect(screen.getByRole('menuitem', { name: 'Contact' })).toHaveAttribute('href', '/contact');

    const menu = screen.getByRole('menu');
    const activeItemId = menu.getAttribute('aria-activedescendant');

    await user.keyboard('{ArrowDown}');
    expect(menu).toHaveAttribute('aria-activedescendant');
    expect(menu.getAttribute('aria-activedescendant')).not.toBe(activeItemId);
  });
});
