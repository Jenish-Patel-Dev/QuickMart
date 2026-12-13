'use client';

import { useState } from 'react';
import { Edit2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { inventoryService, warehouseService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import {
  NeuBadge,
  NeuButton,
  NeuInput,
  NeuModal,
  NeuSelect,
  NeuTable,
} from '@/components/ui';
import type { Warehouse } from '@/types';

export default function AdminWarehousesPage() {
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Warehouse | null>(null);
  const [form, setForm] = useState({
    name: '',
    code: '',
    city: 'Bengaluru',
    address: '',
    pincodes: '560034, 560038',
    managerName: '',
    capacityUnits: 10000,
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
  });

  void revision;

  const warehouses = warehouseService.getAll();
  const inventory = inventoryService.getAll();

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      code: `QM-WH-${warehouses.length + 1}`,
      city: 'Bengaluru',
      address: '',
      pincodes: '560034',
      managerName: '',
      capacityUnits: 10000,
      status: 'ACTIVE',
    });
    setOpen(true);
  };

  const openEdit = (w: Warehouse) => {
    setEditing(w);
    setForm({
      name: w.name,
      code: w.code,
      city: w.city,
      address: w.address,
      pincodes: w.pincodesServed.join(', '),
      managerName: w.managerName,
      capacityUnits: w.capacityUnits,
      status: w.status,
    });
    setOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const pincodesServed = form.pincodes
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);

    if (editing) {
      warehouseService.updateWarehouse(editing.id, {
        name: form.name,
        code: form.code,
        city: form.city,
        address: form.address,
        pincodesServed,
        managerName: form.managerName,
        capacityUnits: form.capacityUnits,
        status: form.status,
      });
      toast.success('Warehouse updated');
    } else {
      warehouseService.createWarehouse({
        name: form.name,
        code: form.code,
        city: form.city,
        address: form.address,
        pincodesServed,
        managerName: form.managerName,
        capacityUnits: form.capacityUnits,
        status: form.status,
      });
      toast.success('Dark store created');
    }
    setOpen(false);
    refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Warehouse &amp; Dark Stores</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Manage fulfillment hubs, managers, capacity, and served pincodes.
          </p>
        </div>
        <NeuButton variant="primary" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Warehouse
        </NeuButton>
      </div>

      <NeuTable
        data={warehouses}
        keyExtractor={(w) => w.id}
        columns={[
          {
            key: 'name',
            header: 'Dark Store',
            render: (w) => (
              <div>
                <p className="font-bold text-sm">{w.name}</p>
                <p className="text-[11px] font-mono text-[var(--qm-text-muted)]">
                  {w.code} · {w.city}
                </p>
              </div>
            ),
          },
          { key: 'mgr', header: 'Manager', render: (w) => w.managerName },
          {
            key: 'pins',
            header: 'Pincodes',
            render: (w) => <span className="font-mono text-xs">{w.pincodesServed.join(', ')}</span>,
          },
          {
            key: 'stock',
            header: 'Units / Capacity',
            render: (w) => {
              const units = inventory
                .filter((r) => r.warehouseId === w.id)
                .reduce((s, r) => s + r.availableQuantity, 0);
              return (
                <span className="text-xs font-bold">
                  {units} / {w.capacityUnits}
                </span>
              );
            },
          },
          {
            key: 'status',
            header: 'Status',
            render: (w) => (
              <NeuBadge tone={w.status === 'ACTIVE' ? 'success' : 'neutral'}>{w.status}</NeuBadge>
            ),
          },
          {
            key: 'action',
            header: 'Action',
            render: (w) => (
              <NeuButton size="sm" variant="default" onClick={() => openEdit(w)}>
                <Edit2 className="h-3.5 w-3.5" /> Edit
              </NeuButton>
            ),
          },
        ]}
      />

      <NeuModal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Edit Warehouse' : 'Create Dark Store'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <NeuInput label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <NeuInput label="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <NeuInput label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
            <NeuInput label="Manager Name" value={form.managerName} onChange={(e) => setForm({ ...form, managerName: e.target.value })} required />
          </div>
          <NeuInput label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
          <NeuInput label="Served Pincodes (comma separated)" value={form.pincodes} onChange={(e) => setForm({ ...form, pincodes: e.target.value })} required />
          <div className="grid grid-cols-2 gap-3">
            <NeuInput label="Capacity (Units)" type="number" value={form.capacityUnits} onChange={(e) => setForm({ ...form, capacityUnits: Number(e.target.value) })} required />
            <NeuSelect label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'ACTIVE' | 'INACTIVE' })}>
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </NeuSelect>
          </div>
          <NeuButton type="submit" variant="primary" className="w-full">
            Save Warehouse
          </NeuButton>
        </form>
      </NeuModal>
    </div>
  );
}
