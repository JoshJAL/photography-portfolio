import RootDocument from '@/components/layout/RootDocument';

import appCss from '@/styles.css?url';

import { SITE_CONFIG } from '@/utils/siteConfig';

import { createRootRoute } from '@tanstack/react-router';

const SITE_TITLE = 'Joshua Levine — Photography';
const SITE_DESCRIPTION = 'A monthly archive of photographic work by Joshua Levine.';
const SOCIAL_IMAGE_ALT = 'Joshua Levine — Photography';
const OPEN_GRAPH_IMAGE_URL = `${SITE_CONFIG.photographyUrl}/opengraph-image.jpeg`;
const TWITTER_IMAGE_URL = `${SITE_CONFIG.photographyUrl}/twitter-image.jpeg`;

export const Route = createRootRoute({
  head: () => ({
    links: [
      { href: appCss, rel: 'stylesheet' },
      { href: '/favicon.ico', rel: 'icon', type: 'image/x-icon' },
      { href: '/icon.jpeg', rel: 'icon', sizes: '1024x768', type: 'image/jpeg' },
      { href: '/apple-icon.jpeg', rel: 'apple-touch-icon', sizes: '1024x768', type: 'image/jpeg' }
    ],
    meta: [
      { charSet: 'utf-8' },
      { content: 'width=device-width, initial-scale=1', name: 'viewport' },
      { content: SITE_DESCRIPTION, name: 'description' },
      { title: SITE_TITLE },
      { content: SITE_TITLE, property: 'og:title' },
      { content: SITE_DESCRIPTION, property: 'og:description' },
      { content: OPEN_GRAPH_IMAGE_URL, property: 'og:image' },
      { content: 'image/jpeg', property: 'og:image:type' },
      { content: '1024', property: 'og:image:width' },
      { content: '768', property: 'og:image:height' },
      { content: SOCIAL_IMAGE_ALT, property: 'og:image:alt' },
      { content: 'summary_large_image', name: 'twitter:card' },
      { content: SITE_TITLE, name: 'twitter:title' },
      { content: SITE_DESCRIPTION, name: 'twitter:description' },
      { content: TWITTER_IMAGE_URL, name: 'twitter:image' },
      { content: 'image/jpeg', name: 'twitter:image:type' },
      { content: '1024', name: 'twitter:image:width' },
      { content: '768', name: 'twitter:image:height' },
      { content: SOCIAL_IMAGE_ALT, name: 'twitter:image:alt' }
    ]
  }),
  shellComponent: RootDocument
});
