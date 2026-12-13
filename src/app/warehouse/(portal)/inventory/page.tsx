'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { inventoryService, productService, warehouseService } from '@/services';
import { formatDateTime } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuButton, NeuCard, NeuSelect, NeuTable } from '@/components/ui';

export default function WarehouseInventoryPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);
  const [filter, setFilter] = useState('ALL');
  void revision;

  const prodMap = new Map(productService.getAllRaw().map((p) => [p.id, p]));
  const whMap = new Map(warehouseService.getAll().map((w) => [w.id, w.name]));

  const records = inventoryService.getAll().filter((r) => {
    if (filter === 'LOW') return r.availableQuantity > 0 && r.availableQuantity <= r.reorderThreshold;
    if (filter === 'OUT') return r.availableQuantity === 0;
    return true;
  });

  const movements = inventoryService.getMovements().slice(0, 12);

  const adjust = (id: string, delta: number) => {
    const res = inventoryService.adjustStock({
      inventoryId: id,
      quantityDelta: delta,
      type: delta > 0 ? 'INBOUND' : 'ADJUSTMENT',
      reason: `Warehouse ${delta > 0 ? 'restock' : 'shrinkage'} adjustment (${delta})`,
      actorId: session?.userId ?? 'usr_warehouse_1',
      actorRole: 'WAREHOUSE',
    });
    if (!res.ok) toast.error(res.error);
    else {
      refresh();
      toast.success('Warehouse stock updated');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Stock Management</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Adjust dark store inventory with strict negative-stock prevention.
          </p>
        </div>
        <div className="w-48">
          <NeuSelect value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="ALL">All SKUs</option>
            <option value="LOW">Low Stock Alerts</option>
            <option value="OUT">Out of Stock</option>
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
                <p className="font-bold text-sm">{prodMap.get(r.productId)?.name ?? r.productId}</p>
                <p className="text-[11px] font-mono text-[var(--qm-text-muted)]">{r.batchCode}</p>
              </div>
            ),
          },
          { key: 'wh', header: 'Hub', render: (r) => whMap.get(r.warehouseId) ?? r.warehouseId },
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
          {
            key: 'act',
            header: 'Adjust',
            render: (r) => (
              <div className="flex items-center gap-2 justify-end">
                <NeuButton size="sm" onClick={() => adjust(r.id, -5)}>
                  <Minus className="h-3 w-3" /> 5
                </NeuButton>
                <NeuButton size="sm" variant="secondary" onClick={() => adjust(r.id, 10)}>
                  <Plus className="h-3 w-3" /> 10
                </NeuButton>
              </div>
            ),
          },
        ]}
      />

      <NeuCard variant="raised" padding="md" className="space-y-3">
        <h3 className="text-sm font-bold">Movement History</h3>
        <div className="space-y-2">
          {movements.map((m) => (
            <div
              key={m.id}
              className="neu-inset-sm rounded-[12px] px-3.5 py-2 flex flex-wrap justify-between gap-2 text-xs"
            >
              <span>
                <strong>{prodMap.get(m.productId)?.name}</strong> — {m.reason}
              </span>
              <span className="font-mono text-[var(--qm-text-muted)]">
                {m.quantityDelta >= 0 ? `+${m.quantityDelta}` : m.quantityDelta} · {formatDateTime(m.createdAt)}
              </span>
            </div>
          ))}
        </div>
      </NeuCard>
    </div>
  );
}
