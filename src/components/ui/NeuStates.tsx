import * as React from 'react';
import { AlertCircle, Inbox, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { NeuCard } from './NeuCard';
import { NeuButton } from './NeuButton';

export function NeuSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'neu-inset-sm animate-pulse rounded-[16px] bg-[var(--qm-surface-inset)]',
        className
      )}
    />
  );
}

export function LoadingState({ message = 'Loading QuickMart data...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="neu-raised h-14 w-14 rounded-[18px] flex items-center justify-center mb-4">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--qm-primary)]" />
      </div>
      <p className="text-sm font-medium text-[var(--qm-text-muted)]">{message}</p>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <NeuCard variant="inset" className="flex flex-col items-center justify-center text-center py-14 px-6">
      <div className="neu-raised-sm h-14 w-14 rounded-[18px] flex items-center justify-center text-[var(--qm-text-muted)] mb-4">
        {icon ?? <Inbox className="h-6 w-6" />}
      </div>
      <h3 className="text-base font-bold text-[var(--qm-text)]">{title}</h3>
      <p className="text-sm text-[var(--qm-text-muted)] mt-1 max-w-md">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </NeuCard>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <NeuCard variant="raised" className="flex flex-col items-center justify-center text-center py-12 px-6">
      <div className="neu-inset-sm h-12 w-12 rounded-[16px] flex items-center justify-center text-[var(--qm-danger)] mb-3">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h3 className="text-base font-bold text-[var(--qm-text)]">{title}</h3>
      <p className="text-sm text-[var(--qm-text-muted)] mt-1 max-w-md">{message}</p>
      {onRetry && (
        <NeuButton variant="primary" size="sm" onClick={onRetry} className="mt-4">
          Try Again
        </NeuButton>
      )}
    </NeuCard>
  );
}

export function StatCard({
  label,
  value,
  sublabel,
  icon,
  tone = 'primary',
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: React.ReactNode;
  tone?: 'primary' | 'info' | 'warning' | 'danger' | 'success';
}) {
  const toneColor = {
    primary: 'text-[var(--qm-primary)]',
    info: 'text-[var(--qm-info)]',
    warning: 'text-[var(--qm-warning)]',
    danger: 'text-[var(--qm-danger)]',
    success: 'text-[var(--qm-success)]',
  }[tone];

  return (
    <NeuCard variant="raised" padding="md" className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--qm-text-muted)]">
          {label}
        </p>
        <p className="text-2xl font-extrabold text-[var(--qm-text)] mt-1.5 tracking-tight truncate">
          {value}
        </p>
        {sublabel && <p className="text-xs text-[var(--qm-text-muted)] mt-1">{sublabel}</p>}
      </div>
      <div className={cn('neu-inset-sm h-11 w-11 rounded-[14px] flex items-center justify-center shrink-0', toneColor)}>
        {icon}
      </div>
    </NeuCard>
  );
}
