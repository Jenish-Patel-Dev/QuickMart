'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { toast } from 'sonner';
import { usersStorage } from '@/lib/storage';
import { orderService } from '@/services';
import { formatDateShort, formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuButton, NeuInput, NeuTable } from '@/components/ui';

export default function AdminCustomersPage() {
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);
  const [search, setSearch] = useState('');

  void revision;

  const customers = usersStorage
    .getAll()
    .filter((u) => u.role === 'BUYER')
    .filter((u) => {
      const q = search.trim().toLowerCase();
      return (
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.includes(q)
      );
    });

  const toggleStatus = (id: string, current: string) => {
    const next = current === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    usersStorage.update(id, (u) => ({
      ...u,
      status: next,
      updatedAt: new Date().toISOString(),
    }));
    refresh();
    toast.success(`Customer account set to ${next}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Customer Management</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Inspect customer order history and manage demo account status.
        </p>
      </div>

      <NeuInput
        placeholder="Search customer by name, email, or phone..."
        leftIcon={<Search className="h-4 w-4" />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <NeuTable
        data={customers}
        keyExtractor={(c) => c.id}
        columns={[
          {
            key: 'name',
            header: 'Customer',
            render: (c) => (
              <div>
                <p className="font-bold text-sm">{c.name}</p>
                <p className="text-xs text-[var(--qm-text-muted)]">{c.email}</p>
              </div>
            ),
          },
          { key: 'phone', header: 'Phone', render: (c) => c.phone },
          {
            key: 'orders',
            header: 'Orders / Spend',
            render: (c) => {
              const orders = orderService.getByCustomer(c.id);
              const spend = orders
                .filter((o) => o.status !== 'CANCELLED')
                .reduce((s, o) => s + o.totalAmount, 0);
              return (
                <span className="text-xs font-bold">
                  {orders.length} order(s) · {formatINR(spend)}
                </span>
              );
            },
          },
          { key: 'joined', header: 'Joined', render: (c) => formatDateShort(c.createdAt) },
          {
            key: 'status',
            header: 'Status',
            render: (c) => (
              <NeuBadge tone={c.status === 'ACTIVE' ? 'success' : 'danger'}>{c.status}</NeuBadge>
            ),
          },
          {
            key: 'action',
            header: 'Action',
            render: (c) => (
              <NeuButton
                size="sm"
                variant={c.status === 'ACTIVE' ? 'danger' : 'primary'}
                onClick={() => toggleStatus(c.id, c.status)}
              >
                {c.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
              </NeuButton>
            ),
          },
        ]}
      />
    </div>
  );
}
