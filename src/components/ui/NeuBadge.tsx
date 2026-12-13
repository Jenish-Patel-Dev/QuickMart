import * as React from 'react';
import { cn } from '@/lib/utils/cn';
import type { OrderStatus } from '@/types';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

export interface NeuBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const TONE_MAP: Record<BadgeTone, string> = {
  neutral: 'bg-[var(--qm-surface-inset)] text-[var(--qm-text-muted)]',
  primary: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  success: 'bg-green-500/15 text-green-700 dark:text-green-300',
  warning: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  danger: 'bg-red-500/15 text-red-700 dark:text-red-300',
  info: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
};

export function NeuBadge({ tone = 'neutral', className, children, ...props }: NeuBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide whitespace-nowrap',
        TONE_MAP[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export function getOrderStatusTone(status: OrderStatus): BadgeTone {
  switch (status) {
    case 'DELIVERED':
      return 'success';
    case 'CANCELLED':
    case 'RETURNED':
      return 'danger';
    case 'OUT_FOR_DELIVERY':
    case 'PICKED_UP':
    case 'ASSIGNED':
      return 'info';
    case 'PENDING':
    case 'PICKING':
    case 'PACKING':
    case 'RETURN_REQUESTED':
    case 'REFUND_PENDING':
      return 'warning';
    case 'CONFIRMED':
    case 'ACCEPTED':
    case 'PROCESSING':
    case 'READY_FOR_PICKUP':
    case 'REFUNDED':
      return 'primary';
    default:
      return 'neutral';
  }
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <NeuBadge tone={getOrderStatusTone(status)}>
      {status.replace(/_/g, ' ')}
    </NeuBadge>
  );
}
