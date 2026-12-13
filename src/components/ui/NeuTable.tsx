'use client';

import * as React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { NeuButton } from './NeuButton';
import { NeuCard } from './NeuCard';

export interface NeuColumn<T> {
  key: string;
  header: string;
  className?: string;
  render: (row: T) => React.ReactNode;
}

export interface NeuTableProps<T> {
  data: T[];
  columns: NeuColumn<T>[];
  keyExtractor: (row: T) => string;
  pageSize?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  onRowClick?: (row: T) => void;
}

export function NeuTable<T>({
  data,
  columns,
  keyExtractor,
  pageSize = 10,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or filter criteria.',
  onRowClick,
}: NeuTableProps<T>) {
  const [page, setPage] = React.useState(1);
  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));
  const safePage = Math.min(page, totalPages);

  React.useEffect(() => {
    setPage(1);
  }, [data.length]);

  const rows = data.slice((safePage - 1) * pageSize, safePage * pageSize);

  if (data.length === 0) {
    return (
      <NeuCard variant="inset" className="text-center py-12">
        <p className="text-base font-semibold text-[var(--qm-text)]">{emptyTitle}</p>
        <p className="text-sm text-[var(--qm-text-muted)] mt-1">{emptyDescription}</p>
      </NeuCard>
    );
  }

  return (
    <div className="space-y-4">
      {/* Desktop Table */}
      <div className="hidden md:block neu-raised rounded-[20px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--qm-surface-inset)]/60 border-b border-[var(--qm-border-subtle)]">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={cn(
                      'px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[var(--qm-text-muted)]',
                      col.className
                    )}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--qm-border-subtle)]">
              {rows.map((row) => (
                <tr
                  key={keyExtractor(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    'transition-colors hover:bg-[var(--qm-surface-inset)]/35',
                    onRowClick && 'cursor-pointer'
                  )}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn('px-4 py-3.5 text-sm text-[var(--qm-text)]', col.className)}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden space-y-3">
        {rows.map((row) => (
          <NeuCard
            key={keyExtractor(row)}
            variant="raised-sm"
            padding="sm"
            interactive={Boolean(onRowClick)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
          >
            <div className="space-y-2">
              {columns.map((col) => (
                <div key={col.key} className="flex items-start justify-between gap-3 text-sm">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[var(--qm-text-muted)] shrink-0 pt-0.5">
                    {col.header}
                  </span>
                  <div className="text-right text-[var(--qm-text)]">{col.render(row)}</div>
                </div>
              ))}
            </div>
          </NeuCard>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[var(--qm-text-muted)]">
            Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, data.length)} of{' '}
            {data.length}
          </p>
          <div className="flex items-center gap-2">
            <NeuButton
              size="sm"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </NeuButton>
            <span className="text-xs font-semibold px-2 text-[var(--qm-text)]">
              {safePage} / {totalPages}
            </span>
            <NeuButton
              size="sm"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next <ChevronRight className="h-4 w-4" />
            </NeuButton>
          </div>
        </div>
      )}
    </div>
  );
}
