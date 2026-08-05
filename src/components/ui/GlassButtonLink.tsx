import { getGlassControlClassName } from './glassControlStyles';

import { createLink } from '@tanstack/react-router';

import type { GlassControlVariant } from './glassControlStyles';
import type { ComponentPropsWithoutRef } from 'react';

interface GlassButtonLinkHostProps extends ComponentPropsWithoutRef<'a'> {
  fit?: boolean;
  variant?: GlassControlVariant;
}

const GlassButtonLink = createLink(function GlassButtonLink({
  className,
  fit = false,
  variant = 'default',
  ...anchorProps
}: GlassButtonLinkHostProps) {
  return <a {...anchorProps} className={getGlassControlClassName({ className, fit, variant })} />;
});

export default GlassButtonLink;
