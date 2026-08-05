import AmbientBackground from '@/components/background/AmbientBackground';
import Footer from '@/components/footer/Footer';
import Header from '@/components/header/Header';

import { TanStackDevtools } from '@tanstack/react-devtools';
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools';
import { HeadContent, Scripts } from '@tanstack/react-router';

interface RootDocumentProps {
  children: React.ReactNode;
}

export default function RootDocument({ children }: RootDocumentProps) {
  return (
    <html lang='en' data-headlessui-focus-visible=''>
      <head>
        <HeadContent />
      </head>
      <body className='flex min-h-screen flex-col font-body antialiased'>
        <AmbientBackground />
        <Header />
        <main id='top' className='relative z-10 mx-auto w-full max-w-7xl flex-1 px-5 pt-28 pb-20'>
          <div className='route-content'>{children}</div>
        </main>
        <Footer />
        {import.meta.env.DEV ? (
          <TanStackDevtools
            config={{ position: 'bottom-right' }}
            plugins={[{ name: 'TanStack Router', render: <TanStackRouterDevtoolsPanel /> }]}
          />
        ) : null}
        <Scripts />
      </body>
    </html>
  );
}
