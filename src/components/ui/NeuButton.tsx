import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export interface NeuButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  loading?: boolean;
}

export const NeuButton = React.forwardRef<HTMLButtonElement, NeuButtonProps>(
  (
    {
      className,
      variant = 'default',
      size = 'md',
      loading = false,
      disabled,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const variantClasses = {
      default: 'neu-btn text-[var(--qm-text)]',
      primary: 'neu-btn-primary font-semibold',
      secondary:
        'neu-btn bg-[var(--qm-surface-elevated)] text-[var(--qm-primary)] font-semibold',
      ghost:
        'bg-transparent hover:bg-[var(--qm-surface-inset)] text-[var(--qm-text-muted)] hover:text-[var(--qm-text)]',
      danger:
        'bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-[4px_6px_14px_rgba(220,38,38,0.28)] border border-white/15 hover:brightness-105 active:brightness-95',
      outline:
        'bg-transparent border border-[var(--qm-border-subtle)] text-[var(--qm-text)] hover:bg-[var(--qm-surface)] hover:shadow-[var(--qm-shadow-raised-sm)]',
    }[variant];

    const sizeClasses = {
      sm: 'h-9 px-3.5 text-xs rounded-[12px] gap-1.5',
      md: 'h-10 px-4.5 text-sm rounded-[14px] gap-2',
      lg: 'h-12 px-6 text-base rounded-[16px] gap-2.5',
      icon: 'h-10 w-10 p-0 rounded-[14px] justify-center',
    }[size];

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center font-medium select-none cursor-pointer transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--qm-primary)] disabled:opacity-50 disabled:cursor-not-allowed',
          variantClasses,
          sizeClasses,
          className
        )}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" />}
        {children}
      </button>
    );
  }
);
NeuButton.displayName = 'NeuButton';
