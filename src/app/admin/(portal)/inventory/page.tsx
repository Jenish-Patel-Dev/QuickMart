'use client';

import { useState } from 'react';
import { inventoryService, productService, warehouseService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuSelect, NeuTable } from '@/components/ui';

export default function AdminInventoryPage() {
  const revision = useQuickMartStore((s) => s.revision);
  const [warehouseFilter, setWarehouseFilter] = useState('ALL');
  void revision;

  const productsMap = new Map(productService.getAllRaw().map((p) => [p.id, p]));
  const warehouses = warehouseService.getAll();
  const whMap = new Map(warehouses.map((w) => [w.id, w.name]));

  const records = inventoryService
    .getAll()
    .filter((r) => warehouseFilter === 'ALL' || r.warehouseId === warehouseFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Platform Inventory</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Cross-warehouse stock levels, reserved quantities &amp; reorder thresholds.
          </p>
        </div>
        <div className="w-56">
          <NeuSelect value={warehouseFilter} onChange={(e) => setWarehouseFilter(e.target.value)}>
            <option value="ALL">All Warehouses</option>
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </NeuSelect>
        </div>
      </div>

      <NeuTable
        data={records}
        keyExtractor={(r) => r.id}
        columns={[
          {
            key: 'prod',
            header: 'Product',
            render: (r) => (
              <div>
                <p className="font-bold text-sm">{productsMap.get(r.productId)?.name ?? r.productId}</p>
                <p className="text-[11px] font-mono text-[var(--qm-text-muted)]">{r.batchCode}</p>
              </div>
            ),
          },
          { key: 'wh', header: 'Dark Store', render: (r) => whMap.get(r.warehouseId) ?? r.warehouseId },
          {
            key: 'onhand',
            header: 'On-Hand',
            render: (r) => <span className="font-mono font-semibold">{r.onHandQuantity}</span>,
          },
          { key: 'res', header: 'Reserved', render: (r) => <span className="font-mono">{r.reservedQuantity}</span> },
          {
            key: 'avail',
            header: 'Available',
            render: (r) => (
              <NeuBadge
                tone={
                  r.availableQuantity === 0
                    ? 'danger'
                    : r.availableQuantity <= r.reorderThreshold
                      ? 'warning'
                      : 'success'
                }
              >
                {r.availableQuantity}
              </NeuBadge>
            ),
          },
          { key: 'min', header: 'Reorder Level', render: (r) => r.reorderThreshold },
        ]}
      />
    </div>
  );
}
