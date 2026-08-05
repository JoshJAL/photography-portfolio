import { SITE_CONFIG } from '@/utils/siteConfig';
import { Link } from '@tanstack/react-router';
import { Camera, Code2, FileText, GitFork, Image, Mail, MessageSquare } from 'lucide-react';

const INTERNAL_LINKS = [
  { icon: Camera, label: 'Archive', to: '/archive' },
  { icon: FileText, label: 'About', to: '/about' },
  { icon: MessageSquare, label: 'Contact', to: '/contact' }
] as const;

const EXTERNAL_LINKS = [
  { href: `mailto:${SITE_CONFIG.email}`, icon: Mail, label: 'Email' },
  { href: SITE_CONFIG.githubUrl, icon: GitFork, label: 'GitHub' },
  { href: SITE_CONFIG.instagramUrl, icon: Image, label: 'Instagram' },
  { href: SITE_CONFIG.mainPortfolioUrl, icon: Code2, label: 'Main portfolio' }
] as const;

const FOOTER_LINK_CLASS = 'gradient-underline w-fit text-champagne no-underline hover:text-naples-yellow';

export default function Footer() {
  return (
    <footer className='relative z-10 flex w-full flex-col gap-5 border-t border-white/10 bg-dark-purple/55 p-5 pb-20 text-white liquid-blur'>
      <p className='text-center text-sm'>&copy; {new Date().getFullYear()} Joshua Levine</p>
      <nav aria-label='Footer navigation' className='mx-auto grid w-full max-w-7xl grid-cols-2 gap-5 sm:grid-cols-4'>
        {INTERNAL_LINKS.map(({ icon: Icon, label, to }) => (
          <Link key={to} to={to} className={FOOTER_LINK_CLASS}>
            <span className='flex items-center gap-2'>
              <Icon aria-hidden='true' className='size-5' />
              {label}
            </span>
          </Link>
        ))}
        {EXTERNAL_LINKS.map(({ href, icon: Icon, label }) => (
          <a
            key={href}
            href={href}
            className={FOOTER_LINK_CLASS}
            rel={href.startsWith('http') ? 'noreferrer' : undefined}
            target={href.startsWith('http') ? '_blank' : undefined}
          >
            <span className='flex items-center gap-2'>
              <Icon aria-hidden='true' className='size-5' />
              {label}
            </span>
          </a>
        ))}
      </nav>
    </footer>
  );
}
