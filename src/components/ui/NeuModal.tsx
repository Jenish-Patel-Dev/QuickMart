'use client';

import * as React from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { NeuButton } from './NeuButton';

export interface NeuModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
}

export function NeuModal({
  open,
  onClose,
  title,
  description,
  size = 'md',
  children,
}: NeuModalProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const sizeClass = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }[size];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className={cn(
          'neu-raised-lg w-full rounded-[24px] p-6 max-h-[90vh] overflow-y-auto',
          sizeClass
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || description) && (
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              {title && <h2 className="text-lg font-bold text-[var(--qm-text)]">{title}</h2>}
              {description && (
                <p className="text-sm text-[var(--qm-text-muted)] mt-1">{description}</p>
              )}
            </div>
            <NeuButton
              size="icon"
              variant="ghost"
              aria-label="Close modal"
              onClick={onClose}
              className="shrink-0"
            >
              <X className="h-4 w-4" />
            </NeuButton>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export interface NeuDrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  side?: 'left' | 'right';
  children: React.ReactNode;
}

export function NeuDrawer({
  open,
  onClose,
  title,
  side = 'right',
  children,
}: NeuDrawerProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex bg-slate-950/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className={cn(
          'neu-raised-lg h-full w-full max-w-md flex flex-col p-5 overflow-y-auto',
          side === 'right' ? 'ml-auto rounded-l-[24px]' : 'mr-auto rounded-r-[24px]'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[var(--qm-border-subtle)]">
          <h2 className="text-lg font-bold text-[var(--qm-text)]">{title ?? 'Panel'}</h2>
          <NeuButton size="icon" variant="ghost" aria-label="Close drawer" onClick={onClose}>
            <X className="h-4 w-4" />
          </NeuButton>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = true,
}: ConfirmDialogProps) {
  return (
    <NeuModal open={open} onClose={onClose} size="sm">
      <div className="flex items-start gap-4">
        <div
          className={cn(
            'h-11 w-11 rounded-[14px] flex items-center justify-center shrink-0 neu-inset-sm',
            danger ? 'text-[var(--qm-danger)]' : 'text-[var(--qm-primary)]'
          )}
        >
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-base font-bold text-[var(--qm-text)]">{title}</h3>
          <p className="text-sm text-[var(--qm-text-muted)]">{message}</p>
        </div>
      </div>
      <div className="mt-6 flex items-center justify-end gap-3">
        <NeuButton variant="default" onClick={onClose}>
          Cancel
        </NeuButton>
        <NeuButton
          variant={danger ? 'danger' : 'primary'}
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </NeuButton>
      </div>
    </NeuModal>
  );
}
