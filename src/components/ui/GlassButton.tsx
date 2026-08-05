import { getGlassControlClassName } from './glassControlStyles';

import type { GlassControlVariant } from './glassControlStyles';

export interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  fit?: boolean;
  variant?: GlassControlVariant;
}

export default function GlassButton({
  children,
  className,
  fit = false,
  type = 'button',
  variant = 'default',
  ...buttonProps
}: GlassButtonProps) {
  return (
    <button {...buttonProps} className={getGlassControlClassName({ className, fit, variant })} type={type}>
      {children}
    </button>
  );
}
