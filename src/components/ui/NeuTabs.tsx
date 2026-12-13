'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export interface NeuTabItem {
  id: string;
  label: string;
  badge?: number | string;
}

export interface NeuTabsProps {
  tabs: NeuTabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}

export function NeuTabs({ tabs, activeTab, onChange, className }: NeuTabsProps) {
  return (
    <div
      role="tablist"
      className={cn(
        'neu-inset-sm inline-flex flex-wrap items-center gap-1.5 rounded-[16px] p-1.5 max-w-full overflow-x-auto',
        className
      )}
    >
      {tabs.map((tab) => {
        const active = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              'px-3.5 py-2 rounded-[12px] text-xs sm:text-sm font-semibold transition-all duration-150 cursor-pointer flex items-center gap-2 whitespace-nowrap',
              active
                ? 'neu-raised-sm text-[var(--qm-primary)]'
                : 'text-[var(--qm-text-muted)] hover:text-[var(--qm-text)]'
            )}
          >
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className={cn(
                  'px-1.5 py-0.5 text-[10px] rounded-full font-bold',
                  active
                    ? 'bg-emerald-500/15 text-[var(--qm-primary)]'
                    : 'bg-[var(--qm-surface)] text-[var(--qm-text-muted)]'
                )}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
