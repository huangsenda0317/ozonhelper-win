type CardVariant = 'product-tile-light' | 'product-tile-parchment' | 'product-tile-dark' | 'store-utility-card';

const variantStyles: Record<CardVariant, string> = {
  'product-tile-light': 'bg-canvas text-ink p-section',
  'product-tile-parchment': 'bg-canvas-parchment text-ink p-section',
  'product-tile-dark': 'bg-surface-tile-1 text-body-on-dark p-section',
  'store-utility-card': 'bg-canvas text-ink rounded-lg p-6 border border-hairline',
};

interface CardProps {
  variant?: CardVariant;
  className?: string;
  children: React.ReactNode;
}

export function Card({ variant = 'store-utility-card', className = '', children }: CardProps) {
  return <div className={`${variantStyles[variant]} ${className}`}>{children}</div>;
}

export function CardGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {children}
    </div>
  );
}
