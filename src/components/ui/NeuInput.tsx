import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export interface NeuInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightSlot?: React.ReactNode;
}

export const NeuInput = React.forwardRef<HTMLInputElement, NeuInputProps>(
  ({ className, label, error, hint, leftIcon, rightSlot, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold tracking-wide text-[var(--qm-text-muted)] uppercase"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3.5 text-[var(--qm-text-muted)]">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'neu-input w-full h-11 rounded-[14px] px-4 text-sm text-[var(--qm-text)] placeholder:text-[var(--qm-text-muted)]/60 disabled:opacity-50',
              leftIcon && 'pl-10',
              rightSlot && 'pr-11',
              error && 'border-red-500/70 focus:border-red-500',
              className
            )}
            {...props}
          />
          {rightSlot && <div className="absolute right-2.5 flex items-center">{rightSlot}</div>}
        </div>
        {error && <p className="text-xs font-medium text-[var(--qm-danger)]">{error}</p>}
        {!error && hint && <p className="text-xs text-[var(--qm-text-muted)]">{hint}</p>}
      </div>
    );
  }
);
NeuInput.displayName = 'NeuInput';

export interface NeuTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const NeuTextarea = React.forwardRef<HTMLTextAreaElement, NeuTextareaProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold tracking-wide text-[var(--qm-text-muted)] uppercase"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            'neu-input w-full min-h-[96px] rounded-[14px] p-3.5 text-sm text-[var(--qm-text)] placeholder:text-[var(--qm-text-muted)]/60 disabled:opacity-50',
            error && 'border-red-500/70',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs font-medium text-[var(--qm-danger)]">{error}</p>}
      </div>
    );
  }
);
NeuTextarea.displayName = 'NeuTextarea';

export interface NeuSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const NeuSelect = React.forwardRef<HTMLSelectElement, NeuSelectProps>(
  ({ className, label, error, id, children, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold tracking-wide text-[var(--qm-text-muted)] uppercase"
          >
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={inputId}
          className={cn(
            'neu-input w-full h-11 rounded-[14px] px-3.5 text-sm text-[var(--qm-text)] cursor-pointer disabled:opacity-50',
            error && 'border-red-500/70',
            className
          )}
          {...props}
        >
          {children}
        </select>
        {error && <p className="text-xs font-medium text-[var(--qm-danger)]">{error}</p>}
      </div>
    );
  }
);
NeuSelect.displayName = 'NeuSelect';
