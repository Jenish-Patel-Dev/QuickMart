import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export interface NeuCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'raised' | 'raised-sm' | 'elevated' | 'inset' | 'flat';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
}

export const NeuCard = React.forwardRef<HTMLDivElement, NeuCardProps>(
  ({ className, variant = 'raised', padding = 'md', interactive = false, children, ...props }, ref) => {
    const variantClasses = {
      raised: 'neu-raised',
      'raised-sm': 'neu-raised-sm',
      elevated: 'neu-raised-lg',
      inset: 'neu-inset',
      flat: 'bg-[var(--qm-surface)] border border-[var(--qm-border)]',
    }[variant];

    const paddingClasses = {
      none: '',
      sm: 'p-3.5',
      md: 'p-5',
      lg: 'p-6 sm:p-7',
    }[padding];

    return (
      <div
        ref={ref}
        className={cn(
          'rounded-[20px] transition-all duration-200',
          variantClasses,
          paddingClasses,
          interactive && 'cursor-pointer hover:-translate-y-0.5 hover:shadow-[var(--qm-shadow-raised-lg)]',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
NeuCard.displayName = 'NeuCard';
