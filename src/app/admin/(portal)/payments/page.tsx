'use client';

import { paymentService } from '@/services';
import { formatDateTime, formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuTable } from '@/components/ui';

export default function AdminPaymentsPage() {
  const revision = useQuickMartStore((s) => s.revision);
  void revision;

  const txs = paymentService.getTransactions();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Demo Payment Ledger</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Simulated payment charges and refunds (no live payment gateway integration).
        </p>
      </div>

      <NeuTable
        data={txs}
        keyExtractor={(t) => t.id}
        columns={[
          { key: 'ref', header: 'Demo Reference', render: (t) => <span className="font-mono font-bold">{t.demoReference}</span> },
          { key: 'ord', header: 'Order #', render: (t) => <span className="font-mono">{t.orderNumber}</span> },
          { key: 'method', header: 'Method', render: (t) => t.method.replace('_DEMO', ' Demo') },
          {
            key: 'type',
            header: 'Type',
            render: (t) => (
              <NeuBadge tone={t.type === 'CHARGE' ? 'primary' : 'warning'}>{t.type}</NeuBadge>
            ),
          },
          { key: 'amt', header: 'Amount', render: (t) => <span className="font-bold">{formatINR(t.amount)}</span> },
          { key: 'status', header: 'Status', render: (t) => <NeuBadge tone="success">{t.status}</NeuBadge> },
          { key: 'date', header: 'Timestamp', render: (t) => formatDateTime(t.createdAt) },
        ]}
      />
    </div>
  );
}
