'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { couponService } from '@/services';
import { formatDateShort, formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import {
  ConfirmDialog,
  NeuBadge,
  NeuButton,
  NeuInput,
  NeuModal,
  NeuSelect,
  NeuTable,
} from '@/components/ui';
import type { Coupon } from '@/types';

export default function AdminCouponsPage() {
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);
  const [open, setOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Coupon | null>(null);
  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'FLAT' as 'FLAT' | 'PERCENTAGE',
    discountValue: 50,
    minOrderAmount: 299,
    maxDiscountAmount: 100,
    usageLimit: 100,
    perCustomerLimit: 2,
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10),
    isActive: true,
  });

  void revision;
  const coupons = couponService.getAll();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    couponService.create({
      ...form,
      startDate: new Date(form.startDate).toISOString(),
      endDate: new Date(form.endDate).toISOString(),
    });
    setOpen(false);
    refresh();
    toast.success(`Coupon ${form.code.toUpperCase()} created!`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Coupon Management</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Coupons created here validate immediately at Buyer Cart &amp; Checkout.
          </p>
        </div>
        <NeuButton variant="primary" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Create Coupon
        </NeuButton>
      </div>

      <NeuTable
        data={coupons}
        keyExtractor={(c) => c.id}
        columns={[
          { key: 'code', header: 'Code', render: (c) => <span className="font-mono font-extrabold text-[var(--qm-primary)]">{c.code}</span> },
          { key: 'desc', header: 'Description', render: (c) => <span className="text-xs">{c.description}</span> },
          {
            key: 'val',
            header: 'Value',
            render: (c) =>
              c.discountType === 'FLAT'
                ? `${formatINR(c.discountValue)} OFF`
                : `${c.discountValue}% (Max ${formatINR(c.maxDiscountAmount)})`,
          },
          { key: 'min', header: 'Min Order', render: (c) => formatINR(c.minOrderAmount) },
          { key: 'usage', header: 'Usage', render: (c) => `${c.usedCount} / ${c.usageLimit}` },
          { key: 'exp', header: 'Valid Until', render: (c) => formatDateShort(c.endDate) },
          {
            key: 'status',
            header: 'Status',
            render: (c) => (
              <NeuButton
                size="sm"
                variant={c.isActive ? 'secondary' : 'default'}
                onClick={() => {
                  couponService.update(c.id, { isActive: !c.isActive });
                  refresh();
                }}
              >
                <NeuBadge tone={c.isActive ? 'success' : 'neutral'}>
                  {c.isActive ? 'ACTIVE' : 'PAUSED'}
                </NeuBadge>
              </NeuButton>
            ),
          },
          {
            key: 'del',
            header: 'Delete',
            render: (c) => (
              <NeuButton size="icon" variant="ghost" onClick={() => setDeleteTarget(c)}>
                <Trash2 className="h-4 w-4 text-[var(--qm-danger)]" />
              </NeuButton>
            ),
          },
        ]}
      />

      <NeuModal open={open} onClose={() => setOpen(false)} title="Create Promo Coupon">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <NeuInput label="Coupon Code" placeholder="SAVE75" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} required />
          <NeuInput label="Description" placeholder="Flat ₹75 off orders ₹499+" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          <div className="grid grid-cols-2 gap-3">
            <NeuSelect label="Discount Type" value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value as 'FLAT' | 'PERCENTAGE' })}>
              <option value="FLAT">FLAT (₹)</option>
              <option value="PERCENTAGE">PERCENTAGE (%)</option>
            </NeuSelect>
            <NeuInput label="Discount Value" type="number" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <NeuInput label="Min Order (₹)" type="number" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })} required />
            <NeuInput label="Max Discount (₹)" type="number" value={form.maxDiscountAmount} onChange={(e) => setForm({ ...form, maxDiscountAmount: Number(e.target.value) })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <NeuInput label="Start Date" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
            <NeuInput label="End Date" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required />
          </div>
          <NeuButton type="submit" variant="primary" className="w-full">
            Save Coupon
          </NeuButton>
        </form>
      </NeuModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            couponService.delete(deleteTarget.id);
            refresh();
            toast.success('Coupon deleted');
          }
        }}
        title="Delete Coupon"
        message={`Delete coupon "${deleteTarget?.code}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
