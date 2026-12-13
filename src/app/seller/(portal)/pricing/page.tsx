'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { productService } from '@/services';
import { formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuButton, NeuInput, NeuModal, NeuTable } from '@/components/ui';
import type { Product } from '@/types';

export default function SellerPricingPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const [editing, setEditing] = useState<Product | null>(null);
  const [mrp, setMrp] = useState(0);
  const [sellingPrice, setSellingPrice] = useState(0);

  void revision;

  const sellerId = session?.sellerId ?? 'sel_1';
  const products = productService.getBySeller(sellerId);

  const openEdit = (p: Product) => {
    setEditing(p);
    setMrp(p.mrp);
    setSellingPrice(p.sellingPrice);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const res = productService.updateProduct(editing.id, { mrp, sellingPrice }, sellerId);
    if (!res.ok) toast.error(res.error);
    else {
      setEditing(null);
      refresh();
      toast.success('Pricing & discount updated across storefront!');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Pricing &amp; Offers</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Adjust MRP, promotional selling prices, and storefront deal badges.
        </p>
      </div>

      <NeuTable
        data={products}
        keyExtractor={(p) => p.id}
        columns={[
          { key: 'name', header: 'Product', render: (p) => <span className="font-bold">{p.name}</span> },
          { key: 'mrp', header: 'MRP', render: (p) => formatINR(p.mrp) },
          { key: 'price', header: 'Selling Price', render: (p) => <span className="font-bold">{formatINR(p.sellingPrice)}</span> },
          { key: 'disc', header: 'Discount', render: (p) => <NeuBadge tone="primary">{p.discountPercent}% OFF</NeuBadge> },
          {
            key: 'deal',
            header: 'Deal Tag',
            render: (p) => (
              <NeuButton
                size="sm"
                variant={p.isDeal ? 'primary' : 'default'}
                onClick={() => {
                  productService.updateProduct(p.id, { isDeal: !p.isDeal }, sellerId);
                  refresh();
                }}
              >
                {p.isDeal ? 'Featured Deal' : 'Mark Deal'}
              </NeuButton>
            ),
          },
          {
            key: 'edit',
            header: 'Action',
            render: (p) => (
              <NeuButton size="sm" variant="secondary" onClick={() => openEdit(p)}>
                Edit Price
              </NeuButton>
            ),
          },
        ]}
      />

      <NeuModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Update Price — ${editing?.name ?? ''}`}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <NeuInput label="MRP (₹)" type="number" value={mrp} onChange={(e) => setMrp(Number(e.target.value))} required />
          <NeuInput
            label="Selling Price (₹)"
            type="number"
            value={sellingPrice}
            onChange={(e) => setSellingPrice(Number(e.target.value))}
            required
          />
          <NeuButton type="submit" variant="primary" className="w-full">
            Save Pricing
          </NeuButton>
        </form>
      </NeuModal>
    </div>
  );
}
