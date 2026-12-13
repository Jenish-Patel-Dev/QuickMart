'use client';

import { useState } from 'react';
import { ArrowLeftRight, Check } from 'lucide-react';
import { toast } from 'sonner';
import { productService, warehouseService } from '@/services';
import { formatDateTime } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import {
  NeuBadge,
  NeuButton,
  NeuInput,
  NeuModal,
  NeuSelect,
  NeuTable,
} from '@/components/ui';

export default function WarehouseTransfersPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const [open, setOpen] = useState(false);
  const products = productService.getAllRaw();
  const warehouses = warehouseService.getAll();

  const [form, setForm] = useState({
    productId: products[0]?.id ?? 'prd_1',
    fromWarehouseId: warehouses[0]?.id ?? 'wh_1',
    toWarehouseId: warehouses[1]?.id ?? 'wh_2',
    quantity: 5,
  });

  void revision;

  const prodMap = new Map(products.map((p) => [p.id, p.name]));
  const whMap = new Map(warehouses.map((w) => [w.id, w.name]));
  const transfers = warehouseService.getTransfers();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = warehouseService.createTransfer({
      ...form,
      requestedBy: session?.name ?? 'Warehouse Manager',
    });
    if (!res.ok) toast.error(res.error);
    else {
      setOpen(false);
      refresh();
      toast.success('Stock transfer requested!');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Inter-Warehouse Stock Transfers</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Rebalance inventory safely between dark stores.
          </p>
        </div>
        <NeuButton variant="primary" onClick={() => setOpen(true)}>
          <ArrowLeftRight className="h-4 w-4" /> New Transfer
        </NeuButton>
      </div>

      <NeuTable
        data={transfers}
        keyExtractor={(t) => t.id}
        columns={[
          { key: 'prod', header: 'Product', render: (t) => <span className="font-bold">{prodMap.get(t.productId) ?? t.productId}</span> },
          { key: 'from', header: 'From', render: (t) => whMap.get(t.fromWarehouseId) ?? t.fromWarehouseId },
          { key: 'to', header: 'To', render: (t) => whMap.get(t.toWarehouseId) ?? t.toWarehouseId },
          { key: 'qty', header: 'Qty', render: (t) => <span className="font-mono font-bold">{t.quantity}</span> },
          {
            key: 'status',
            header: 'Status',
            render: (t) => <NeuBadge tone={t.status === 'COMPLETED' ? 'success' : 'warning'}>{t.status}</NeuBadge>,
          },
          { key: 'date', header: 'Requested', render: (t) => formatDateTime(t.createdAt) },
          {
            key: 'act',
            header: 'Action',
            render: (t) =>
              t.status !== 'COMPLETED' ? (
                <NeuButton
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    const res = warehouseService.completeTransfer(
                      t.id,
                      session?.userId ?? 'usr_warehouse_1'
                    );
                    if (!res.ok) toast.error(res.error);
                    else {
                      refresh();
                      toast.success('Transfer completed & stock balanced!');
                    }
                  }}
                >
                  <Check className="h-3.5 w-3.5" /> Complete
                </NeuButton>
              ) : (
                <span className="text-xs text-[var(--qm-text-muted)]">Done</span>
              ),
          },
        ]}
      />

      <NeuModal open={open} onClose={() => setOpen(false)} title="Create Stock Transfer">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <NeuSelect label="Product" value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>
            ))}
          </NeuSelect>
          <div className="grid grid-cols-2 gap-3">
            <NeuSelect label="From Hub" value={form.fromWarehouseId} onChange={(e) => setForm({ ...form, fromWarehouseId: e.target.value })}>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </NeuSelect>
            <NeuSelect label="To Hub" value={form.toWarehouseId} onChange={(e) => setForm({ ...form, toWarehouseId: e.target.value })}>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </NeuSelect>
          </div>
          <NeuInput
            label="Quantity"
            type="number"
            min={1}
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
            required
          />
          <NeuButton type="submit" variant="primary" className="w-full">
            Submit Transfer Request
          </NeuButton>
        </form>
      </NeuModal>
    </div>
  );
}
