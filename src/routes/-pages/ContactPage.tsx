import GlassButton from '@/components/ui/GlassButton';
import GlassPanel from '@/components/ui/GlassPanel';
import SectionHeading from '@/components/ui/SectionHeading';
import TiltCard from '@/components/ui/TiltCard';
import { sendContactEmail } from '@/server/send-contact-email';
import { CONTACT_FIELD_LIMITS } from '@/utils/contactValidation';
import { SITE_CONFIG } from '@/utils/siteConfig';

import { useState } from 'react';

import { ExternalLink, GitFork, Image, Mail } from 'lucide-react';

type FormStatus = 'idle' | 'sending' | 'success' | 'error';

const FIELD_CLASS =
  'w-full rounded-xl border border-verdigris/20 bg-dark-purple/35 px-4 py-3 text-sm text-white placeholder:text-white/35 liquid-blur focus:border-naples-yellow/60 focus:outline-none';

export default function ContactPage() {
  const [status, setStatus] = useState<FormStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('sending');
    setErrorMessage('');

    const formData = new FormData(event.currentTarget);

    try {
      await sendContactEmail({
        data: {
          email: String(formData.get('email') ?? ''),
          message: String(formData.get('message') ?? ''),
          name: String(formData.get('name') ?? '')
        }
      });
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
    }
  };

  return (
    <article className='rise-in gap-8'>
      <SectionHeading as='h1' eyebrow='Say hello'>
        Get in touch
      </SectionHeading>

      <div className='grid items-start gap-6 md:grid-cols-2'>
        <TiltCard className='rounded-2xl' innerClassName='rounded-2xl' scale={1.015} tiltMax={5}>
          <GlassPanel tint='caribbean' className='space-y-6'>
            <div className='space-y-3'>
              <h2>Connect</h2>
              <p className='text-sm leading-7 text-white/75'>
                Available for collaboration, prints, and commissions. Feel free to reach out through any channel.
              </p>
            </div>
            <div className='flex flex-col gap-3'>
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className='flex items-center gap-3 rounded-xl border border-verdigris/15 bg-dark-purple/25 p-3 text-sm text-white no-underline hover:bg-verdigris/20 hover:text-white'
              >
                <Mail aria-hidden='true' className='size-5 text-verdigris' />
                <span className='min-w-0 truncate'>{SITE_CONFIG.email}</span>
              </a>
              <a
                href={SITE_CONFIG.instagramUrl}
                className='flex items-center gap-3 rounded-xl border border-verdigris/15 bg-dark-purple/25 p-3 text-sm text-white no-underline hover:bg-verdigris/20 hover:text-white'
                rel='noreferrer'
                target='_blank'
              >
                <Image aria-hidden='true' className='size-5 text-verdigris' />
                Instagram
                <ExternalLink aria-hidden='true' className='ml-auto size-4 text-white/40' />
              </a>
              <a
                href={SITE_CONFIG.githubUrl}
                className='flex items-center gap-3 rounded-xl border border-verdigris/15 bg-dark-purple/25 p-3 text-sm text-white no-underline hover:bg-verdigris/20 hover:text-white'
                rel='noreferrer'
                target='_blank'
              >
                <GitFork aria-hidden='true' className='size-5 text-verdigris' />
                GitHub
                <ExternalLink aria-hidden='true' className='ml-auto size-4 text-white/40' />
              </a>
            </div>
          </GlassPanel>
        </TiltCard>

        <TiltCard className='rounded-2xl' innerClassName='rounded-2xl' scale={1.015} tiltMax={5}>
          <GlassPanel tint='dark-cyan'>
            {status === 'success' ? (
              <div aria-live='polite' className='flex min-h-80 flex-col items-center justify-center gap-4 text-center'>
                <div className='flex size-16 items-center justify-center rounded-full bg-verdigris/20'>
                  <Mail aria-hidden='true' className='size-7 text-verdigris' />
                </div>
                <h2>Message sent</h2>
                <p className='text-sm text-white/75'>Thanks for reaching out. I&apos;ll get back to you soon.</p>
              </div>
            ) : (
              <form className='flex flex-col gap-5' onSubmit={handleSubmit}>
                <h2>Send a message</h2>
                <div>
                  <label htmlFor='name' className='mb-2 block text-xs font-semibold text-white/70'>
                    Name
                  </label>
                  <input
                    id='name'
                    name='name'
                    type='text'
                    autoComplete='name'
                    className={FIELD_CLASS}
                    maxLength={CONTACT_FIELD_LIMITS.name}
                    placeholder='Your name'
                    required
                  />
                </div>
                <div>
                  <label htmlFor='email' className='mb-2 block text-xs font-semibold text-white/70'>
                    Email
                  </label>
                  <input
                    id='email'
                    name='email'
                    type='email'
                    autoComplete='email'
                    className={FIELD_CLASS}
                    maxLength={CONTACT_FIELD_LIMITS.email}
                    placeholder='you@example.com'
                    required
                  />
                </div>
                <div>
                  <label htmlFor='message' className='mb-2 block text-xs font-semibold text-white/70'>
                    Message
                  </label>
                  <textarea
                    id='message'
                    name='message'
                    className={`${FIELD_CLASS} resize-y`}
                    maxLength={CONTACT_FIELD_LIMITS.message}
                    placeholder='What is on your mind?'
                    required
                    rows={6}
                  />
                </div>
                {status === 'error' ? (
                  <p aria-live='polite' className='text-sm text-bittersweet'>
                    {errorMessage}
                  </p>
                ) : null}
                <GlassButton type='submit' disabled={status === 'sending'} variant='color-swap-2'>
                  {status === 'sending' ? 'Sending…' : 'Send message'}
                </GlassButton>
              </form>
            )}
          </GlassPanel>
        </TiltCard>
      </div>
    </article>
  );
}
