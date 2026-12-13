'use client';

import { useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { categoryService, productService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import {
  ConfirmDialog,
  NeuBadge,
  NeuButton,
  NeuInput,
  NeuModal,
  NeuTable,
  NeuTextarea,
} from '@/components/ui';
import type { Category } from '@/types';

export default function AdminCategoriesPage() {
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: '', description: '', sortOrder: 1, isActive: true });

  void revision;

  const categories = categoryService.getAll();
  const products = productService.getAllRaw();

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '', sortOrder: categories.length + 1, isActive: true });
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      description: cat.description,
      sortOrder: cat.sortOrder,
      isActive: cat.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      categoryService.update(editing.id, form);
      toast.success('Category updated');
    } else {
      categoryService.create(form);
      toast.success('Category created');
    }
    setModalOpen(false);
    refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Category Management</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Categories containing products are protected from accidental deletion.
          </p>
        </div>
        <NeuButton variant="primary" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Category
        </NeuButton>
      </div>

      <NeuTable
        data={categories}
        keyExtractor={(c) => c.id}
        columns={[
          {
            key: 'name',
            header: 'Category',
            render: (c) => (
              <div className="flex items-center gap-3">
                <img src={c.image} alt={c.name} className="h-10 w-10 rounded-[10px] object-cover neu-inset-sm" />
                <div>
                  <p className="font-bold text-sm">{c.name}</p>
                  <p className="text-[11px] font-mono text-[var(--qm-text-muted)]">/{c.slug}</p>
                </div>
              </div>
            ),
          },
          {
            key: 'count',
            header: 'Products',
            render: (c) => products.filter((p) => p.categoryId === c.id).length,
          },
          { key: 'order', header: 'Sort', render: (c) => c.sortOrder },
          {
            key: 'status',
            header: 'Status',
            render: (c) => (
              <NeuBadge tone={c.isActive ? 'success' : 'neutral'}>
                {c.isActive ? 'ACTIVE' : 'INACTIVE'}
              </NeuBadge>
            ),
          },
          {
            key: 'actions',
            header: 'Actions',
            render: (c) => (
              <div className="flex items-center gap-2 justify-end">
                <NeuButton size="sm" variant="default" onClick={() => openEdit(c)}>
                  <Edit2 className="h-3.5 w-3.5" /> Edit
                </NeuButton>
                <NeuButton size="icon" variant="ghost" onClick={() => setDeleteTarget(c)}>
                  <Trash2 className="h-4 w-4 text-[var(--qm-danger)]" />
                </NeuButton>
              </div>
            ),
          },
        ]}
      />

      <NeuModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'New Category'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <NeuInput
            label="Category Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <NeuTextarea
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
          <NeuInput
            label="Sort Order"
            type="number"
            value={form.sortOrder}
            onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
            required
          />
          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="accent-emerald-600"
            />
            Active on storefront
          </label>
          <NeuButton type="submit" variant="primary" className="w-full">
            {editing ? 'Update Category' : 'Create Category'}
          </NeuButton>
        </form>
      </NeuModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          const res = categoryService.safeDelete(deleteTarget.id);
          if (!res.ok) toast.error(res.error);
          else {
            refresh();
            toast.success('Category deleted');
          }
        }}
        title="Delete Category"
        message={`Delete "${deleteTarget?.name}"? (Blocked automatically if products exist.)`}
        confirmLabel="Delete"
      />
    </div>
  );
}
