'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { inventoryService, productService } from '@/services';
import { formatDateTime } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuButton, NeuCard, NeuSelect, NeuTable } from '@/components/ui';

export default function SellerInventoryPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);
  const [filter, setFilter] = useState('ALL');

  void revision;

  const sellerId = session?.sellerId ?? 'sel_1';
  const sellerProducts = productService.getBySeller(sellerId);
  const productMap = new Map(sellerProducts.map((p) => [p.id, p]));

  const records = inventoryService
    .getAll()
    .filter((r) => r.sellerId === sellerId)
    .filter((r) => {
      if (filter === 'LOW') return r.availableQuantity > 0 && r.availableQuantity <= r.reorderThreshold;
      if (filter === 'OUT') return r.availableQuantity === 0;
      return true;
    });

  const movements = inventoryService
    .getMovements()
    .filter((m) => productMap.has(m.productId))
    .slice(0, 10);

  const adjust = (inventoryId: string, delta: number) => {
    const res = inventoryService.adjustStock({
      inventoryId,
      quantityDelta: delta,
      type: 'ADJUSTMENT',
      reason: `Manual seller adjustment (${delta > 0 ? '+' : ''}${delta})`,
      actorId: session?.userId ?? 'usr_seller_1',
      actorRole: 'SELLER',
    });
    if (!res.ok) toast.error(res.error);
    else {
      refresh();
      toast.success('Inventory updated');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Inventory Management</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Adjust available stock safely (negative stock is blocked).
          </p>
        </div>
        <div className="w-48">
          <NeuSelect value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="ALL">All SKUs</option>
            <option value="LOW">Low Stock (≤12)</option>
            <option value="OUT">Out of Stock</option>
          </NeuSelect>
        </div>
      </div>

      <NeuTable
        data={records}
        keyExtractor={(r) => r.id}
        columns={[
          {
            key: 'product',
            header: 'Product',
            render: (r) => (
              <div>
                <p className="font-bold text-sm">{productMap.get(r.productId)?.name ?? r.productId}</p>
                <p className="text-[11px] font-mono text-[var(--qm-text-muted)]">Batch: {r.batchCode}</p>
              </div>
            ),
          },
          {
            key: 'available',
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
                {r.availableQuantity} units
              </NeuBadge>
            ),
          },
          {
            key: 'reserved',
            header: 'Reserved',
            render: (r) => <span className="text-xs font-semibold">{r.reservedQuantity}</span>,
          },
          {
            key: 'adjust',
            header: 'Quick Adjust',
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
        <h3 className="text-sm font-bold text-[var(--qm-text)]">Recent Stock Movements</h3>
        {movements.length === 0 ? (
          <p className="text-xs text-[var(--qm-text-muted)]">No stock movements logged yet.</p>
        ) : (
          <div className="space-y-2">
            {movements.map((m) => (
              <div
                key={m.id}
                className="neu-inset-sm rounded-[12px] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-bold">{productMap.get(m.productId)?.name}</span>
                  <span className="text-[var(--qm-text-muted)] ml-2">{m.reason}</span>
                </div>
                <div className="flex items-center gap-3">
                  <NeuBadge tone={m.quantityDelta >= 0 ? 'success' : 'warning'}>
                    {m.quantityDelta >= 0 ? `+${m.quantityDelta}` : m.quantityDelta}
                  </NeuBadge>
                  <span className="text-[var(--qm-text-muted)] font-mono">
                    {formatDateTime(m.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </NeuCard>
    </div>
  );
}
