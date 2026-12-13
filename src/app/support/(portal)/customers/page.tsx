'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { usersStorage } from '@/lib/storage';
import { orderService, supportService } from '@/services';
import { formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuInput, NeuTable } from '@/components/ui';

export default function SupportCustomersPage() {
  const revision = useQuickMartStore((s) => s.revision);
  const [search, setSearch] = useState('');
  void revision;

  const customers = usersStorage
    .getAll()
    .filter((u) => u.role === 'BUYER')
    .filter((u) => {
      const q = search.trim().toLowerCase();
      return !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Customer Lookup</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Quickly view buyer profiles, order counts, and open tickets.
        </p>
      </div>

      <NeuInput
        placeholder="Search customer by name or email..."
        leftIcon={<Search className="h-4 w-4" />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <NeuTable
        data={customers}
        keyExtractor={(c) => c.id}
        columns={[
          { key: 'name', header: 'Customer', render: (c) => <span className="font-bold">{c.name}</span> },
          { key: 'email', header: 'Email', render: (c) => c.email },
          { key: 'phone', header: 'Phone', render: (c) => c.phone },
          {
            key: 'orders',
            header: 'Orders / Spend',
            render: (c) => {
              const orders = orderService.getByCustomer(c.id);
              const total = orders.reduce((s, o) => s + o.totalAmount, 0);
              return `${orders.length} · ${formatINR(total)}`;
            },
          },
          {
            key: 'tickets',
            header: 'Tickets',
            render: (c) => supportService.getAll().filter((t) => t.customerId === c.id).length,
          },
          {
            key: 'status',
            header: 'Status',
            render: (c) => <NeuBadge tone={c.status === 'ACTIVE' ? 'success' : 'danger'}>{c.status}</NeuBadge>,
          },
        ]}
      />
    </div>
  );
}
