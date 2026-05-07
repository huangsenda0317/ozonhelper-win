type TileVariant = 'light' | 'parchment' | 'dark' | 'dark-2' | 'dark-3';

const variantStyles: Record<TileVariant, string> = {
  light: 'bg-canvas text-ink',
  parchment: 'bg-canvas-parchment text-ink',
  dark: 'bg-surface-tile-1 text-body-on-dark',
  'dark-2': 'bg-surface-tile-2 text-body-on-dark',
  'dark-3': 'bg-surface-tile-3 text-body-on-dark',
};

interface TileProps {
  variant?: TileVariant;
  className?: string;
  children: React.ReactNode;
}

export function Tile({ variant = 'light', className = '', children }: TileProps) {
  return (
    <section className={`w-full py-section ${variantStyles[variant]} ${className}`}>
      <div className="max-w-[1440px] mx-auto px-8">{children}</div>
    </section>
  );
}
