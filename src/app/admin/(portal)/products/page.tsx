'use client';

import { useState } from 'react';
import { Check, Edit2, Eye, EyeOff, Search, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { categoryService, productService, sellerService } from '@/services';
import { formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import {
  ConfirmDialog,
  NeuBadge,
  NeuButton,
  NeuInput,
  NeuModal,
  NeuSelect,
  NeuTable,
  NeuTextarea,
} from '@/components/ui';
import type { Product } from '@/types';

export default function AdminProductsPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    brand: '',
    categoryId: '',
    unit: '',
    mrp: 0,
    sellingPrice: 0,
    stock: 0,
    description: '',
  });

  void revision;

  const sellersMap = new Map(sellerService.getAll().map((s) => [s.id, s.storeName]));
  const categories = categoryService.getAll();
  const catsMap = new Map(categories.map((c) => [c.id, c.name]));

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

  const openEdit = (p: Product) => {
    setEditing(p);
    setEditForm({
      name: p.name,
      brand: p.brand,
      categoryId: p.categoryId,
      unit: p.unit,
      mrp: p.mrp,
      sellingPrice: p.sellingPrice,
      stock: p.stock,
      description: p.description,
    });
  };

  const handleEditSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const res = productService.updateProduct(editing.id, editForm, undefined, {
      id: session?.userId ?? 'usr_admin_1',
      role: 'ADMIN',
    });
    if (!res.ok) {
      toast.error(res.error ?? 'Update failed');
      return;
    }
    setEditing(null);
    refresh();
    toast.success('Canonical product updated across Buyer, Seller & Warehouse!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Platform Product Moderation</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Approve seller submissions, edit canonical product records, and control visibility.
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
              <div className="flex items-center gap-1.5 justify-end flex-wrap">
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
                <NeuButton size="sm" variant="secondary" onClick={() => openEdit(p)}>
                  <Edit2 className="h-3.5 w-3.5" /> Edit
                </NeuButton>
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

      <NeuModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Edit Product — ${editing?.name ?? ''}`}
        size="lg"
      >
        <form onSubmit={handleEditSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <NeuInput
              label="Product Name"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              required
            />
            <NeuInput
              label="Brand"
              value={editForm.brand}
              onChange={(e) => setEditForm({ ...editForm, brand: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <NeuSelect
              label="Category"
              value={editForm.categoryId}
              onChange={(e) => setEditForm({ ...editForm, categoryId: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </NeuSelect>
            <NeuInput
              label="Unit"
              value={editForm.unit}
              onChange={(e) => setEditForm({ ...editForm, unit: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <NeuInput
              label="MRP (₹)"
              type="number"
              value={editForm.mrp}
              onChange={(e) => setEditForm({ ...editForm, mrp: Number(e.target.value) })}
              required
            />
            <NeuInput
              label="Selling Price (₹)"
              type="number"
              value={editForm.sellingPrice}
              onChange={(e) => setEditForm({ ...editForm, sellingPrice: Number(e.target.value) })}
              required
            />
            <NeuInput
              label="Available Stock"
              type="number"
              min={0}
              value={editForm.stock}
              onChange={(e) => setEditForm({ ...editForm, stock: Number(e.target.value) })}
              required
            />
          </div>
          <NeuTextarea
            label="Description"
            value={editForm.description}
            onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
            required
          />
          <NeuButton type="submit" variant="primary" className="w-full">
            Save Canonical Product
          </NeuButton>
        </form>
      </NeuModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            const res = productService.deleteProduct(deleteTarget.id);
            refresh();
            toast.success(
              res.archived
                ? `Archived "${deleteTarget.name}" (preserved historical order references)`
                : `Deleted "${deleteTarget.name}"`
            );
          }
        }}
        title="Remove Product"
        message={`Remove "${deleteTarget?.name}"? Products with existing orders will be archived cleanly so order history remains intact.`}
        confirmLabel="Confirm"
      />
    </div>
  );
}
