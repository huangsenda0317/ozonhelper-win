import { ButtonHTMLAttributes, forwardRef } from 'react';

type ButtonVariant = 'primary' | 'secondary-pill' | 'dark-utility' | 'pearl-capsule' | 'store-hero';

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary rounded-pill px-[22px] py-[11px] active:scale-95 transition-transform focus:outline-2 focus:outline-primary-focus',
  'secondary-pill': 'bg-transparent text-primary border border-primary rounded-pill px-[22px] py-[11px] active:scale-95 transition-transform',
  'dark-utility': 'bg-ink text-body-on-dark rounded-sm px-[15px] py-[8px] text-sm active:scale-95 transition-transform',
  'pearl-capsule': 'bg-surface-pearl text-ink-muted-80 rounded-md px-[14px] py-[8px] text-sm border border-divider-soft',
  'store-hero': 'bg-primary text-on-primary rounded-pill px-[28px] py-[14px] text-lg font-light active:scale-95 transition-transform',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', className = '', children, ...props }, ref) => (
    <button ref={ref} className={`${variantStyles[variant]} ${className}`} {...props}>
      {children}
    </button>
  ),
);

Button.displayName = 'Button';
