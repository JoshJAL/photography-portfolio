import MobileMenu from './MobileMenu';

import { Link } from '@tanstack/react-router';

const NAV_LINKS = [
  { exact: true, label: 'Home', to: '/' },
  { exact: false, label: 'Archive', to: '/archive' },
  { exact: true, label: 'About', to: '/about' },
  { exact: true, label: 'Contact', to: '/contact' }
] as const;

export default function Header() {
  return (
    <header className='fixed top-0 z-50 w-full p-2'>
      <nav
        aria-label='Primary navigation'
        className='pop glass-edge mx-auto flex w-full max-w-7xl items-center gap-5 rounded-2xl border border-white/10 bg-dark-purple/55 p-3 text-white liquid-blur'
      >
        <Link
          to='/'
          activeOptions={{ exact: true }}
          className='font-display text-xl font-semibold text-white no-underline transition-transform duration-200 ease-in-out hover:scale-105 hover:text-white md:text-2xl'
        >
          Joshua Levine
        </Link>
        <div className='flex-1' />
        <div className='hidden items-center gap-6 md:flex'>
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              activeOptions={{ exact: link.exact }}
              activeProps={{ className: 'gradient-underline is-active pb-0.5 text-sm font-medium text-white' }}
              className='gradient-underline pb-0.5 text-sm font-medium text-white/75 no-underline hover:text-white'
            >
              {link.label}
            </Link>
          ))}
        </div>
        <div className='md:hidden'>
          <MobileMenu />
        </div>
      </nav>
    </header>
  );
}
