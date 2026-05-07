import { InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...props }, ref) => (
    <div className="flex flex-col gap-1">
      {label && <label className="text-sm text-ink-muted-80">{label}</label>}
      <input
        ref={ref}
        className={`rounded-pill px-5 py-3 border border-hairline bg-canvas text-ink font-body text-[17px] focus:outline-2 focus:outline-primary-focus ${error ? 'border-red-500' : ''} ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  ),
);

Input.displayName = 'Input';
