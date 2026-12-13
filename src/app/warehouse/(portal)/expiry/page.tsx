'use client';

import { useState } from 'react';
import { productService, warehouseService } from '@/services';
import { formatDateShort } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuSelect, NeuTable } from '@/components/ui';

export default function WarehouseExpiryPage() {
  const revision = useQuickMartStore((s) => s.revision);
  const [windowDays, setWindowDays] = useState(30);
  void revision;

  const prodMap = new Map(productService.getAllRaw().map((p) => [p.id, p.name]));
  const whMap = new Map(warehouseService.getAll().map((w) => [w.id, w.name]));
  const batches = warehouseService.getNearExpiryBatches(windowDays);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Batch Expiry Tracking</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Monitor perishable grocery batches approaching shelf-life expiry.
          </p>
        </div>
        <div className="w-48">
          <NeuSelect value={String(windowDays)} onChange={(e) => setWindowDays(Number(e.target.value))}>
            <option value="7">Expiring within 7 days</option>
            <option value="21">Expiring within 21 days</option>
            <option value="30">Expiring within 30 days</option>
            <option value="180">Expiring within 180 days</option>
          </NeuSelect>
        </div>
      </div>

      <NeuTable
        data={batches}
        keyExtractor={(r) => r.id}
        columns={[
          { key: 'batch', header: 'Batch Code', render: (r) => <span className="font-mono font-bold">{r.batchCode}</span> },
          { key: 'prod', header: 'Product', render: (r) => prodMap.get(r.productId) ?? r.productId },
          { key: 'wh', header: 'Dark Store', render: (r) => whMap.get(r.warehouseId) ?? r.warehouseId },
          { key: 'qty', header: 'Units', render: (r) => r.availableQuantity },
          {
            key: 'exp',
            header: 'Expiry Date',
            render: (r) => {
              const daysLeft = r.expiryDate
                ? Math.ceil((new Date(r.expiryDate).getTime() - Date.now()) / 86400_000)
                : 999;
              return (
                <NeuBadge tone={daysLeft <= 7 ? 'danger' : daysLeft <= 21 ? 'warning' : 'success'}>
                  {r.expiryDate ? `${formatDateShort(r.expiryDate)} (${daysLeft}d)` : 'N/A'}
                </NeuBadge>
              );
            },
          },
        ]}
      />
    </div>
  );
}
