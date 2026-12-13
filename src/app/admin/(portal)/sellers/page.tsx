'use client';

import { useState } from 'react';
import { Check, Ban, Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import { authService, sellerService } from '@/services';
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

export default function AdminSellersPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [addOpen, setAddOpen] = useState(false);
  const [newSeller, setNewSeller] = useState({
    name: '',
    storeName: '',
    email: '',
    phone: '+91 98000 11223',
    password: 'demo123',
    businessType: 'Grocery & Essentials',
    city: 'Bengaluru',
    pincode: '560034',
  });

  void revision;

  const sellers = sellerService.getAll().filter((s) => {
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q ||
      s.storeName.toLowerCase().includes(q) ||
      s.ownerName.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'ALL' || s.approvalStatus === statusFilter;
    return matchesQ && matchesStatus;
  });

  const setApproval = (id: string, status: 'APPROVED' | 'REJECTED' | 'SUSPENDED') => {
    sellerService.setApproval(
      id,
      status,
      session?.userId ?? 'usr_admin_1',
      session?.name ?? 'Admin'
    );
    refresh();
    toast.success(`Seller status updated to ${status}`);
  };

  const handleAddSeller = (e: React.FormEvent) => {
    e.preventDefault();
    const res = authService.registerSeller(newSeller);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    // Keep admin session active!
    if (session) {
      authService.login(session.email, 'demo123', 'ADMIN');
    }
    setAddOpen(false);
    refresh();
    toast.success(`Added seller "${newSeller.storeName}"`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Seller Management</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Approve new vendors, verify demo KYC, suspend stores, and inspect earnings.
          </p>
        </div>
        <NeuButton variant="primary" onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" /> Add Seller
        </NeuButton>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <NeuInput
            placeholder="Search store name, owner, email..."
            leftIcon={<Search className="h-4 w-4" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <NeuSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="ALL">All Statuses</option>
          <option value="PENDING">Pending Approval</option>
          <option value="APPROVED">Approved</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="REJECTED">Rejected</option>
        </NeuSelect>
      </div>

      <NeuTable
        data={sellers}
        keyExtractor={(s) => s.id}
        columns={[
          {
            key: 'store',
            header: 'Store / Owner',
            render: (s) => (
              <div>
                <p className="font-bold text-sm">{s.storeName}</p>
                <p className="text-xs text-[var(--qm-text-muted)]">
                  {s.ownerName} · {s.email}
                </p>
              </div>
            ),
          },
          {
            key: 'kyc',
            header: 'KYC',
            render: (s) => (
              <NeuBadge tone={s.kycStatus === 'VERIFIED' ? 'success' : 'warning'}>
                {s.kycStatus}
              </NeuBadge>
            ),
          },
          {
            key: 'comm',
            header: 'Commission',
            render: (s) => <span className="font-mono font-bold">{s.commissionRate}%</span>,
          },
          {
            key: 'sales',
            header: 'Gross Sales',
            render: (s) => {
              const fin = sellerService.getFinancialSummary(s.id);
              return <span className="font-bold">{formatINR(fin.grossSales)}</span>;
            },
          },
          {
            key: 'status',
            header: 'Status',
            render: (s) => (
              <NeuBadge
                tone={
                  s.approvalStatus === 'APPROVED'
                    ? 'success'
                    : s.approvalStatus === 'PENDING'
                      ? 'warning'
                      : 'danger'
                }
              >
                {s.approvalStatus}
              </NeuBadge>
            ),
          },
          {
            key: 'actions',
            header: 'Actions',
            render: (s) => (
              <div className="flex items-center gap-2 justify-end">
                {s.approvalStatus !== 'APPROVED' && (
                  <NeuButton size="sm" variant="primary" onClick={() => setApproval(s.id, 'APPROVED')}>
                    <Check className="h-3.5 w-3.5" /> Approve
                  </NeuButton>
                )}
                {s.approvalStatus === 'PENDING' && (
                  <NeuButton size="sm" variant="danger" onClick={() => setApproval(s.id, 'REJECTED')}>
                    Reject
                  </NeuButton>
                )}
                {s.approvalStatus === 'APPROVED' && (
                  <NeuButton size="sm" variant="danger" onClick={() => setApproval(s.id, 'SUSPENDED')}>
                    <Ban className="h-3.5 w-3.5" /> Suspend
                  </NeuButton>
                )}
              </div>
            ),
          },
        ]}
      />

      <NeuModal open={addOpen} onClose={() => setAddOpen(false)} title="Add New Seller">
        <form onSubmit={handleAddSeller} className="space-y-3.5">
          <NeuInput
            label="Owner Name"
            value={newSeller.name}
            onChange={(e) => setNewSeller({ ...newSeller, name: e.target.value })}
            required
          />
          <NeuInput
            label="Store Name"
            value={newSeller.storeName}
            onChange={(e) => setNewSeller({ ...newSeller, storeName: e.target.value })}
            required
          />
          <NeuInput
            label="Email"
            type="email"
            value={newSeller.email}
            onChange={(e) => setNewSeller({ ...newSeller, email: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <NeuInput
              label="City"
              value={newSeller.city}
              onChange={(e) => setNewSeller({ ...newSeller, city: e.target.value })}
              required
            />
            <NeuInput
              label="Pincode"
              value={newSeller.pincode}
              onChange={(e) => setNewSeller({ ...newSeller, pincode: e.target.value })}
              required
            />
          </div>
          <NeuButton type="submit" variant="primary" className="w-full">
            Create Seller
          </NeuButton>
        </form>
      </NeuModal>
    </div>
  );
}
