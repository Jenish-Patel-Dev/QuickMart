'use client';

import { paymentService } from '@/services';
import { formatDateTime, formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuTable } from '@/components/ui';

export default function SupportRefundsPage() {
  const revision = useQuickMartStore((s) => s.revision);
  void revision;

  const refunds = paymentService.getRefunds();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Refund Coordination</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Live refund status synchronized with Admin Refund Moderation.
        </p>
      </div>

      <NeuTable
        data={refunds}
        keyExtractor={(r) => r.id}
        columns={[
          { key: 'ord', header: 'Order #', render: (r) => <span className="font-mono font-bold">{r.orderNumber}</span> },
          { key: 'cust', header: 'Customer', render: (r) => r.customerName },
          { key: 'type', header: 'Type', render: (r) => r.type },
          { key: 'reason', header: 'Reason', render: (r) => <span className="text-xs">{r.reason}</span> },
          { key: 'amt', header: 'Amount', render: (r) => formatINR(r.amount) },
          {
            key: 'status',
            header: 'Status',
            render: (r) => (
              <NeuBadge
                tone={
                  r.status === 'PROCESSED'
                    ? 'success'
                    : r.status === 'PENDING'
                      ? 'warning'
                      : 'danger'
                }
              >
                {r.status}
              </NeuBadge>
            ),
          },
          { key: 'date', header: 'Updated', render: (r) => formatDateTime(r.updatedAt) },
        ]}
      />
    </div>
  );
}
