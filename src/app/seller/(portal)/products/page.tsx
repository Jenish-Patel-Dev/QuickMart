'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { categoryService, productService } from '@/services';
import { formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import {
  ConfirmDialog,
  NeuBadge,
  NeuButton,
  NeuInput,
  NeuSelect,
  NeuTable,
} from '@/components/ui';
import type { Product } from '@/types';

export default function SellerProductsPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  void revision;

  const sellerId = session?.sellerId ?? 'sel_1';
  const categoriesMap = new Map(categoryService.getAll().map((c) => [c.id, c.name]));

  const products = productService.getBySeller(sellerId).filter((p) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'ALL' || p.approvalStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">My Products</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            New products require Super Admin approval before appearing in the Buyer catalog.
          </p>
        </div>
        <Link href="/seller/products/new">
          <NeuButton variant="primary">
            <Plus className="h-4 w-4" /> Add Product
          </NeuButton>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <NeuInput
            placeholder="Search by product name, SKU, or brand..."
            leftIcon={<Search className="h-4 w-4" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <NeuSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="ALL">All Statuses</option>
          <option value="APPROVED">Approved</option>
          <option value="PENDING_APPROVAL">Pending Approval</option>
          <option value="REJECTED">Rejected</option>
        </NeuSelect>
      </div>

      <NeuTable
        data={products}
        keyExtractor={(p) => p.id}
        columns={[
          {
            key: 'name',
            header: 'Product',
            render: (p) => (
              <div className="flex items-center gap-3">
                <img
                  src={p.images[0]}
                  alt={p.name}
                  className="h-10 w-10 rounded-[10px] object-cover neu-inset-sm shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">{p.name}</p>
                  <p className="text-[11px] font-mono text-[var(--qm-text-muted)]">
                    {p.sku} · {categoriesMap.get(p.categoryId) ?? 'General'}
                  </p>
                </div>
              </div>
            ),
          },
          {
            key: 'price',
            header: 'Price / MRP',
            render: (p) => (
              <div>
                <p className="font-bold">{formatINR(p.sellingPrice)}</p>
                <p className="text-[11px] line-through text-[var(--qm-text-muted)]">
                  {formatINR(p.mrp)}
                </p>
              </div>
            ),
          },
          {
            key: 'stock',
            header: 'Stock',
            render: (p) => (
              <NeuBadge tone={p.stock === 0 ? 'danger' : p.stock <= 12 ? 'warning' : 'success'}>
                {p.stock} units
              </NeuBadge>
            ),
          },
          {
            key: 'status',
            header: 'Approval',
            render: (p) => (
              <NeuBadge
                tone={
                  p.approvalStatus === 'APPROVED'
                    ? 'success'
                    : p.approvalStatus === 'PENDING_APPROVAL'
                      ? 'warning'
                      : 'danger'
                }
              >
                {p.approvalStatus.replace('_', ' ')}
              </NeuBadge>
            ),
          },
          {
            key: 'actions',
            header: 'Actions',
            render: (p) => (
              <div className="flex items-center gap-2 justify-end">
                <Link href={`/seller/products/${p.id}/edit`}>
                  <NeuButton size="sm" variant="default">
                    <Edit2 className="h-3.5 w-3.5" /> Edit
                  </NeuButton>
                </Link>
                <NeuButton
                  size="icon"
                  variant="ghost"
                  aria-label="Delete product"
                  onClick={() => setDeleteTarget(p)}
                >
                  <Trash2 className="h-4 w-4 text-[var(--qm-danger)]" />
                </NeuButton>
              </div>
            ),
          },
        ]}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          const res = productService.deleteProduct(deleteTarget.id, sellerId);
          if (!res.ok) toast.error(res.error);
          else {
            refresh();
            toast.success(`Deleted "${deleteTarget.name}"`);
          }
        }}
        title="Delete Product?"
        message={`Permanently delete "${deleteTarget?.name}" from your seller catalog?`}
        confirmLabel="Delete Product"
      />
    </div>
  );
}
