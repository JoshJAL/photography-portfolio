export type GlassPanelTint = 'cerulean' | 'caribbean' | 'dark-cyan' | 'verdigris' | 'neutral';

const TINT_CLASSES: Record<GlassPanelTint, string> = {
  caribbean: 'border-caribbean-current/20 bg-caribbean-current/30',
  cerulean: 'border-cerulean/20 bg-cerulean/30',
  'dark-cyan': 'border-dark-cyan/20 bg-dark-cyan/30',
  neutral: 'border-davys-gray/20 bg-davys-gray/30',
  verdigris: 'border-verdigris/20 bg-verdigris/30'
};

export interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  tint?: GlassPanelTint;
}

export default function GlassPanel({ children, className, tint = 'cerulean', ...panelProps }: GlassPanelProps) {
  return (
    <div
      {...panelProps}
      className={`pop glass-edge rounded-2xl border ${TINT_CLASSES[tint]} p-5 text-white liquid-blur sm:p-7 ${className ?? ''}`}
    >
      {children}
    </div>
  );
}
