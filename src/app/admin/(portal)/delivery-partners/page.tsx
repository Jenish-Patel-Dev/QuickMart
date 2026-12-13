'use client';

import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { deliveryService } from '@/services';
import { formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import {
  NeuBadge,
  NeuButton,
  NeuInput,
  NeuModal,
  NeuSelect,
  NeuTable,
} from '@/components/ui';
import type { DeliveryPartner } from '@/types';

export default function AdminDeliveryPartnersPage() {
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '+91 98000 00000',
    email: '',
    vehicleType: 'SCOOTER' as DeliveryPartner['vehicleType'],
    vehicleNumber: 'KA-01-QM-1234',
    zone: 'Koramangala',
  });

  void revision;
  const partners = deliveryService.getAll();

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    deliveryService.addPartner(form);
    setOpen(false);
    refresh();
    toast.success('Delivery partner added and approved');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Delivery Partners</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Approve riders, monitor availability, and track completed deliveries &amp; earnings.
          </p>
        </div>
        <NeuButton variant="primary" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Add Rider
        </NeuButton>
      </div>

      <NeuTable
        data={partners}
        keyExtractor={(p) => p.id}
        columns={[
          {
            key: 'name',
            header: 'Rider',
            render: (p) => (
              <div>
                <p className="font-bold text-sm">{p.name}</p>
                <p className="text-xs text-[var(--qm-text-muted)]">
                  {p.phone} · {p.zone}
                </p>
              </div>
            ),
          },
          {
            key: 'vehicle',
            header: 'Vehicle',
            render: (p) => (
              <span className="text-xs font-mono">
                {p.vehicleType} ({p.vehicleNumber})
              </span>
            ),
          },
          {
            key: 'avail',
            header: 'Availability',
            render: (p) => (
              <NeuBadge tone={p.isAvailable ? 'success' : 'neutral'}>
                {p.isAvailable ? 'ONLINE' : 'OFFLINE'}
              </NeuBadge>
            ),
          },
          {
            key: 'stats',
            header: 'Deliveries / Earnings',
            render: (p) => (
              <span className="text-xs font-bold">
                {p.completedDeliveries} trips · {formatINR(p.totalEarnings)}
              </span>
            ),
          },
          {
            key: 'approval',
            header: 'Approval',
            render: (p) => (
              <NeuBadge
                tone={
                  p.approvalStatus === 'APPROVED'
                    ? 'success'
                    : p.approvalStatus === 'PENDING'
                      ? 'warning'
                      : 'danger'
                }
              >
                {p.approvalStatus}
              </NeuBadge>
            ),
          },
          {
            key: 'action',
            header: 'Actions',
            render: (p) => (
              <div className="flex gap-2 justify-end">
                {p.approvalStatus !== 'APPROVED' ? (
                  <NeuButton
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      deliveryService.updateApproval(p.id, 'APPROVED');
                      refresh();
                      toast.success(`${p.name} approved`);
                    }}
                  >
                    <Check className="h-3.5 w-3.5" /> Approve
                  </NeuButton>
                ) : (
                  <NeuButton
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      deliveryService.updateApproval(p.id, 'SUSPENDED');
                      refresh();
                      toast.success(`${p.name} suspended`);
                    }}
                  >
                    Suspend
                  </NeuButton>
                )}
              </div>
            ),
          },
        ]}
      />

      <NeuModal open={open} onClose={() => setOpen(false)} title="Add Delivery Partner">
        <form onSubmit={handleAdd} className="space-y-3.5">
          <NeuInput label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <div className="grid grid-cols-2 gap-3">
            <NeuInput label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            <NeuInput label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <NeuSelect
              label="Vehicle Type"
              value={form.vehicleType}
              onChange={(e) => setForm({ ...form, vehicleType: e.target.value as DeliveryPartner['vehicleType'] })}
            >
              <option value="EV_CYCLE">EV Cycle</option>
              <option value="SCOOTER">Scooter</option>
              <option value="BIKE">Motorbike</option>
            </NeuSelect>
            <NeuInput label="Vehicle Number" value={form.vehicleNumber} onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })} required />
          </div>
          <NeuInput label="Assigned Zone" value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value })} required />
          <NeuButton type="submit" variant="primary" className="w-full">
            Save Rider
          </NeuButton>
        </form>
      </NeuModal>
    </div>
  );
}
