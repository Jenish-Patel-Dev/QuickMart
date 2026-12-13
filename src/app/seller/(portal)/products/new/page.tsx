'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';
import { productSchema } from '@/lib/validation/schemas';
import { categoryService, productService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import {
  NeuButton,
  NeuCard,
  NeuInput,
  NeuSelect,
  NeuTextarea,
} from '@/components/ui';

export default function SellerNewProductPage() {
  const router = useRouter();
  const session = useQuickMartStore((s) => s.session);
  const refresh = useQuickMartStore((s) => s.refresh);
  const categories = categoryService.getAll(true);

  const [form, setForm] = useState({
    name: '',
    sku: `QM-${Math.floor(200 + Math.random() * 799)}`,
    brand: '',
    categoryId: categories[0]?.id ?? 'cat_fruits',
    unit: '500 g',
    mrp: 150,
    sellingPrice: 120,
    stock: 25,
    description: '',
    imageUrl: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = productSchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        next[String(i.path[0])] = i.message;
      });
      setErrors(next);
      return;
    }
    setErrors({});
    const sellerId = session?.sellerId ?? 'sel_1';
    const created = productService.createProduct(parsed.data, sellerId, false);
    refresh();
    toast.success(`"${created.name}" submitted for Super Admin approval!`);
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
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Add New Product</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Submitted products appear in the Super Admin approval queue before going live to Buyers.
        </p>
      </div>

      <NeuCard variant="raised" padding="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NeuInput
              label="Product Name"
              placeholder="Organic Alphonso Mangoes"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={errors.name}
            />
            <NeuInput
              label="Brand"
              placeholder="FreshHarvest"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              error={errors.brand}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <NeuInput
              label="SKU"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              error={errors.sku}
            />
            <NeuSelect
              label="Category"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              error={errors.categoryId}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </NeuSelect>
            <NeuInput
              label="Unit / Weight"
              placeholder="500 g, 1 L, 6 pcs"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              error={errors.unit}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <NeuInput
              label="MRP (₹)"
              type="number"
              value={form.mrp}
              onChange={(e) => setForm({ ...form, mrp: Number(e.target.value) })}
              error={errors.mrp}
            />
            <NeuInput
              label="Selling Price (₹)"
              type="number"
              value={form.sellingPrice}
              onChange={(e) => setForm({ ...form, sellingPrice: Number(e.target.value) })}
              error={errors.sellingPrice}
            />
            <NeuInput
              label="Initial Stock"
              type="number"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
              error={errors.stock}
            />
          </div>

          <NeuTextarea
            label="Product Description"
            placeholder="Describe freshness, sourcing, nutritional highlights..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            error={errors.description}
          />

          <NeuInput
            label="Image URL (Optional — auto-generated artwork if blank)"
            placeholder="Leave blank for crisp auto-generated product illustration"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Link href="/seller/products">
              <NeuButton variant="default">Cancel</NeuButton>
            </Link>
            <NeuButton type="submit" variant="primary">
              <Save className="h-4 w-4" /> Submit Product
            </NeuButton>
          </div>
        </form>
      </NeuCard>
    </div>
  );
}
