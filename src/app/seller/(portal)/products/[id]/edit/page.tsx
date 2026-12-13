'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';
import { categoryService, productService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import {
  EmptyState,
  NeuButton,
  NeuCard,
  NeuInput,
  NeuSelect,
  NeuTextarea,
} from '@/components/ui';

export default function SellerEditProductPage() {
  const params = useParams<{ id: string }>();
  const id = String(params?.id ?? '');
  const router = useRouter();
  const session = useQuickMartStore((s) => s.session);
  const refresh = useQuickMartStore((s) => s.refresh);

  const sellerId = session?.sellerId ?? 'sel_1';
  const product = productService.getById(id);
  const categories = categoryService.getAll();

  const [form, setForm] = useState({
    name: product?.name ?? '',
    brand: product?.brand ?? '',
    categoryId: product?.categoryId ?? '',
    unit: product?.unit ?? '',
    mrp: product?.mrp ?? 0,
    sellingPrice: product?.sellingPrice ?? 0,
    stock: product?.stock ?? 0,
    description: product?.description ?? '',
  });

  if (!product || product.sellerId !== sellerId) {
    return (
      <EmptyState
        title="Product unavailable"
        description="You can only edit products owned by your seller store."
        action={
          <Link href="/seller/products">
            <NeuButton variant="primary">Back to Products</NeuButton>
          </Link>
        }
      />
    );
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = productService.updateProduct(product.id, form, sellerId);
    if (!res.ok) {
      toast.error(res.error ?? 'Failed to update');
      return;
    }
    refresh();
    toast.success('Product updated across shared catalog!');
    router.push('/seller/products');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link
          href="/seller/products"
          className="text-xs font-bold text-[var(--qm-primary)] inline-flex items-center gap-1 hover:underline mb-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Products
        </Link>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Edit Product</h2>
      </div>

      <NeuCard variant="raised" padding="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NeuInput
              label="Product Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <NeuInput
              label="Brand"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NeuSelect
              label="Category"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </NeuSelect>
            <NeuInput
              label="Unit"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <NeuInput
              label="MRP (₹)"
              type="number"
              value={form.mrp}
              onChange={(e) => setForm({ ...form, mrp: Number(e.target.value) })}
              required
            />
            <NeuInput
              label="Selling Price (₹)"
              type="number"
              value={form.sellingPrice}
              onChange={(e) => setForm({ ...form, sellingPrice: Number(e.target.value) })}
              required
            />
            <NeuInput
              label="Stock"
              type="number"
              min={0}
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
              required
            />
          </div>

          <NeuTextarea
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />

          <div className="flex justify-end gap-3">
            <Link href="/seller/products">
              <NeuButton variant="default">Cancel</NeuButton>
            </Link>
            <NeuButton type="submit" variant="primary">
              <Save className="h-4 w-4" /> Save Changes
            </NeuButton>
          </div>
        </form>
      </NeuCard>
    </div>
  );
}
