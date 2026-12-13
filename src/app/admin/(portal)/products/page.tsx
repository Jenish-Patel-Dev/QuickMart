'use client';

import { useState } from 'react';
import { Check, Eye, EyeOff, Search, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { categoryService, productService, sellerService } from '@/services';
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

export default function AdminProductsPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  void revision;

  const sellersMap = new Map(sellerService.getAll().map((s) => [s.id, s.storeName]));
  const catsMap = new Map(categoryService.getAll().map((c) => [c.id, c.name]));

  const products = productService.getAllRaw().filter((p) => {
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'ALL' || p.approvalStatus === statusFilter;
    return matchesQ && matchesStatus;
  });

  const handleApprove = (id: string, approve: boolean) => {
    productService.setApprovalStatus(
      id,
      approve ? 'APPROVED' : 'REJECTED',
      session?.userId ?? 'usr_admin_1',
      session?.name ?? 'Admin',
      approve ? undefined : 'Rejected by Admin moderation'
    );
    refresh();
    toast.success(approve ? 'Product approved and published to Buyer catalog!' : 'Product rejected');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Platform Product Moderation</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Approve seller submissions, toggle publication visibility, and manage catalog items.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <NeuInput
            placeholder="Search products, SKU, brand..."
            leftIcon={<Search className="h-4 w-4" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <NeuSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="ALL">All Products</option>
          <option value="PENDING_APPROVAL">Pending Approval</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </NeuSelect>
      </div>

      <NeuTable
        data={products}
        keyExtractor={(p) => p.id}
        columns={[
          {
            key: 'product',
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
                  <p className="text-[11px] text-[var(--qm-text-muted)]">
                    {p.sku} · {catsMap.get(p.categoryId)} · {sellersMap.get(p.sellerId)}
                  </p>
                </div>
              </div>
            ),
          },
          { key: 'price', header: 'Price', render: (p) => formatINR(p.sellingPrice) },
          { key: 'stock', header: 'Stock', render: (p) => p.stock },
          {
            key: 'approval',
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
              <div className="flex items-center gap-1.5 justify-end">
                {p.approvalStatus !== 'APPROVED' && (
                  <NeuButton size="sm" variant="primary" onClick={() => handleApprove(p.id, true)}>
                    <Check className="h-3.5 w-3.5" /> Approve
                  </NeuButton>
                )}
                {p.approvalStatus === 'PENDING_APPROVAL' && (
                  <NeuButton size="sm" variant="danger" onClick={() => handleApprove(p.id, false)}>
                    <X className="h-3.5 w-3.5" /> Reject
                  </NeuButton>
                )}
                {p.approvalStatus === 'APPROVED' && (
                  <NeuButton
                    size="sm"
                    variant="default"
                    onClick={() => {
                      productService.updateProduct(p.id, { isPublished: !p.isPublished });
                      refresh();
                      toast.success(p.isPublished ? 'Unpublished from Buyer site' : 'Published to Buyer site');
                    }}
                  >
                    {p.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {p.isPublished ? 'Hide' : 'Publish'}
                  </NeuButton>
                )}
                <NeuButton size="icon" variant="ghost" onClick={() => setDeleteTarget(p)}>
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
          if (deleteTarget) {
            productService.deleteProduct(deleteTarget.id);
            refresh();
            toast.success(`Deleted "${deleteTarget.name}"`);
          }
        }}
        title="Delete Product"
        message={`Remove "${deleteTarget?.name}" permanently from QuickMart?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
