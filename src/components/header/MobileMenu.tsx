import { SITE_CONFIG } from '@/utils/siteConfig';
import { Menu as HeadlessMenu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { Link } from '@tanstack/react-router';
import { GitFork, Image, Menu as MenuIcon } from 'lucide-react';

const MENU_LINK_CLASS =
  'flex w-full items-center gap-2 px-4 py-2.5 text-sm text-white no-underline transition-colors data-focus:bg-verdigris/45 data-focus:text-white';

export default function MobileMenu() {
  return (
    <HeadlessMenu as='div' className='relative inline-block text-left'>
      <MenuButton
        aria-label='Open navigation menu'
        className='pop nice-hover-no-shadow inline-flex cursor-pointer justify-center rounded-xl border border-bittersweet/30 bg-bittersweet/50 p-2 text-white liquid-blur hover:border-naples-yellow/30 hover:bg-naples-yellow/50 hover:text-black'
      >
        <MenuIcon aria-hidden='true' className='size-6' />
      </MenuButton>
      <MenuItems
        anchor={{ gap: 8, padding: 8, to: 'bottom end' }}
        className='subtle-pop z-60 w-60 origin-top-right divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-cerulean/85 text-white liquid-blur transition duration-200 ease-out focus:outline-hidden data-closed:scale-95 data-closed:opacity-0'
        modal
        portal
        transition
      >
        <div className='py-1'>
          <MenuItem>
            <Link to='/' className={MENU_LINK_CLASS}>
              Home
            </Link>
          </MenuItem>
          <MenuItem>
            <Link to='/archive' className={MENU_LINK_CLASS}>
              Archive
            </Link>
          </MenuItem>
          <MenuItem>
            <Link to='/about' className={MENU_LINK_CLASS}>
              About
            </Link>
          </MenuItem>
          <MenuItem>
            <Link to='/contact' className={MENU_LINK_CLASS}>
              Contact
            </Link>
          </MenuItem>
        </div>
        <div className='py-1'>
          <MenuItem>
            <a href={SITE_CONFIG.githubUrl} className={MENU_LINK_CLASS} rel='noreferrer' target='_blank'>
              <GitFork aria-hidden='true' className='size-4' />
              GitHub
            </a>
          </MenuItem>
          <MenuItem>
            <a href={SITE_CONFIG.instagramUrl} className={MENU_LINK_CLASS} rel='noreferrer' target='_blank'>
              <Image aria-hidden='true' className='size-4' />
              Instagram
            </a>
          </MenuItem>
          <MenuItem>
            <a href={SITE_CONFIG.mainPortfolioUrl} className={MENU_LINK_CLASS} rel='noreferrer' target='_blank'>
              Main portfolio
            </a>
          </MenuItem>
        </div>
      </MenuItems>
    </HeadlessMenu>
  );
}
