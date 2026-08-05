export type GlassControlVariant = 'default' | 'color-swap' | 'color-swap-2' | 'danger';

const GLASS_CONTROL_VARIANTS: Record<GlassControlVariant, string> = {
  'color-swap': 'border-cerulean/20 bg-cerulean/50 hover:border-verdigris/20 hover:bg-verdigris/50 hover:text-white',
  'color-swap-2':
    'border-bittersweet/20 bg-bittersweet/50 hover:border-cerulean/20 hover:bg-cerulean/50 hover:text-white',
  danger: 'border-red-600/20 bg-red-600/50 hover:border-red-800/20 hover:bg-red-800/50',
  default:
    'border-verdigris/20 bg-verdigris/50 hover:border-naples-yellow/20 hover:bg-naples-yellow/50 hover:text-black'
};

interface GlassControlClassOptions {
  className?: string;
  fit?: boolean;
  variant: GlassControlVariant;
}

export function getGlassControlClassName({ className, fit = false, variant }: GlassControlClassOptions): string {
  return [
    'pop nice-hover-no-shadow inline-flex cursor-pointer items-center justify-center rounded-xl border',
    fit ? 'w-fit' : 'w-full',
    GLASS_CONTROL_VARIANTS[variant],
    'px-4 py-2.5 text-center text-sm font-semibold text-white no-underline liquid-blur',
    'transition-[background-color,border-color,color,box-shadow,opacity,transform] duration-300 ease-in-out',
    'hover:-translate-y-0.5 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50',
    className
  ]
    .filter(Boolean)
    .join(' ');
}
