import { validateContactForm } from '@/utils/contactValidation';
import { SITE_CONFIG } from '@/utils/siteConfig';

import { Resend } from 'resend';

import { createServerFn } from '@tanstack/react-start';

export const sendContactEmail = createServerFn({ method: 'POST' })
  .validator(validateContactForm)
  .handler(async ({ data }) => {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { email, message, name } = data;
    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM_EMAIL ?? 'Photography Portfolio <onboarding@resend.dev>',
      replyTo: email,
      subject: `Photography portfolio contact from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      to: process.env.CONTACT_EMAIL ?? SITE_CONFIG.email
    });

    if (error) throw new Error('Failed to send email. Please try again.');

    return { success: true };
  });
