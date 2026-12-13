'use client';

import { useState } from 'react';
import { MapPin, Plus, Star, Trash2, Edit2 } from 'lucide-react';
import { toast } from 'sonner';
import { addressesStorage, generateId } from '@/lib/storage';
import { addressSchema } from '@/lib/validation/schemas';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import {
  ConfirmDialog,
  EmptyState,
  NeuBadge,
  NeuButton,
  NeuCard,
  NeuInput,
  NeuModal,
  NeuSelect,
  NeuSkeleton,
} from '@/components/ui';
import type { Address } from '@/types';

const EMPTY_FORM = {
  label: 'Home' as 'Home' | 'Work' | 'Other',
  recipientName: '',
  phone: '',
  line1: '',
  line2: '',
  landmark: '',
  city: 'Bengaluru',
  state: 'Karnataka',
  pincode: '560034',
  isDefault: false,
};

export default function AddressesPage() {
  const hydrated = useQuickMartStore((s) => s.hydrated);
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  void revision;

  if (!hydrated) {
    return <NeuSkeleton className="h-72 w-full rounded-[24px]" />;
  }

  const userId = session?.userId ?? 'usr_buyer_1';
  const addresses = addressesStorage.findByUserId(userId);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (addr: Address) => {
    setEditingId(addr.id);
    setForm({
      label: addr.label,
      recipientName: addr.recipientName,
      phone: addr.phone,
      line1: addr.line1,
      line2: addr.line2 ?? '',
      landmark: addr.landmark ?? '',
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
      isDefault: addr.isDefault,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = addressSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? 'Invalid address');
      return;
    }

    const now = new Date().toISOString();
    if (parsed.data.isDefault) {
      addresses.forEach((a) => {
        if (a.isDefault) addressesStorage.update(a.id, (x) => ({ ...x, isDefault: false }));
      });
    }

    if (editingId) {
      addressesStorage.update(editingId, (a) => ({
        ...a,
        ...parsed.data,
        updatedAt: now,
      }));
      toast.success('Address updated');
    } else {
      addressesStorage.upsert({
        ...parsed.data,
        id: generateId('addr'),
        userId,
        serviceable: true,
        createdAt: now,
        updatedAt: now,
      });
      toast.success('Address added');
    }
    setModalOpen(false);
    refresh();
  };

  const setDefault = (id: string) => {
    addresses.forEach((a) => {
      addressesStorage.update(a.id, (x) => ({ ...x, isDefault: x.id === id }));
    });
    refresh();
    toast.success('Default address updated');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--qm-text)]">Saved Addresses</h1>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Manage delivery locations for quick checkout.
          </p>
        </div>
        <NeuButton variant="primary" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Address
        </NeuButton>
      </div>

      {addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin className="h-7 w-7" />}
          title="No saved addresses"
          description="Add a home or work delivery address to speed up checkout."
          action={
            <NeuButton variant="primary" onClick={openCreate}>
              Add First Address
            </NeuButton>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <NeuCard key={addr.id} variant="raised-sm" padding="md" className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <NeuBadge tone={addr.isDefault ? 'primary' : 'neutral'}>{addr.label}</NeuBadge>
                  {addr.isDefault && <NeuBadge tone="success">DEFAULT</NeuBadge>}
                </div>
                <div className="flex items-center gap-1.5">
                  <NeuButton size="icon" variant="ghost" aria-label="Edit address" onClick={() => openEdit(addr)}>
                    <Edit2 className="h-4 w-4" />
                  </NeuButton>
                  <NeuButton size="icon" variant="ghost" aria-label="Delete address" onClick={() => setDeleteId(addr.id)}>
                    <Trash2 className="h-4 w-4 text-[var(--qm-danger)]" />
                  </NeuButton>
                </div>
              </div>
              <div>
                <p className="text-sm font-bold text-[var(--qm-text)]">{addr.recipientName}</p>
                <p className="text-xs text-[var(--qm-text-muted)] mt-1">
                  {addr.line1}
                  {addr.line2 ? `, ${addr.line2}` : ''}
                </p>
                <p className="text-xs text-[var(--qm-text-muted)]">
                  {addr.city}, {addr.state} - {addr.pincode}
                </p>
                <p className="text-xs text-[var(--qm-text-muted)] mt-1">Phone: {addr.phone}</p>
              </div>
              {!addr.isDefault && (
                <NeuButton size="sm" variant="secondary" onClick={() => setDefault(addr.id)}>
                  <Star className="h-3.5 w-3.5" /> Set as Default
                </NeuButton>
              )}
            </NeuCard>
          ))}
        </div>
      )}

      <NeuModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Address' : 'Add Delivery Address'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <NeuSelect
              label="Label"
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value as 'Home' | 'Work' | 'Other' })}
            >
              <option value="Home">Home</option>
              <option value="Work">Work</option>
              <option value="Other">Other</option>
            </NeuSelect>
            <NeuInput
              label="Pincode"
              value={form.pincode}
              onChange={(e) => setForm({ ...form, pincode: e.target.value })}
              maxLength={6}
            />
          </div>
          <NeuInput
            label="Recipient Name"
            value={form.recipientName}
            onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
          />
          <NeuInput
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <NeuInput
            label="Address Line 1"
            value={form.line1}
            onChange={(e) => setForm({ ...form, line1: e.target.value })}
          />
          <NeuInput
            label="Area / Street (Optional)"
            value={form.line2}
            onChange={(e) => setForm({ ...form, line2: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <NeuInput
              label="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
            <NeuInput
              label="State"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
              className="accent-emerald-600"
            />
            Set as default delivery address
          </label>
          <NeuButton type="submit" variant="primary" className="w-full">
            {editingId ? 'Update Address' : 'Save Address'}
          </NeuButton>
        </form>
      </NeuModal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            addressesStorage.delete(deleteId);
            refresh();
            toast.success('Address deleted');
          }
        }}
        title="Delete Address"
        message="Are you sure you want to remove this saved address?"
        confirmLabel="Delete"
      />
    </div>
  );
}
