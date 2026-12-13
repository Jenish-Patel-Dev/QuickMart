'use client';

import { Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { paymentService } from '@/services';
import { formatDateTime, formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuButton, NeuTable } from '@/components/ui';

export default function AdminRefundsPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);
  void revision;

  const refunds = paymentService.getRefunds();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Refund Management</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Approving a demo refund updates both the Order payment status and Payment Ledger.
        </p>
      </div>

      <NeuTable
        data={refunds}
        keyExtractor={(r) => r.id}
        columns={[
          { key: 'ord', header: 'Order #', render: (r) => <span className="font-mono font-bold">{r.orderNumber}</span> },
          { key: 'cust', header: 'Customer', render: (r) => r.customerName },
          { key: 'type', header: 'Type', render: (r) => <NeuBadge tone="info">{r.type}</NeuBadge> },
          { key: 'reason', header: 'Reason', render: (r) => <span className="text-xs">{r.reason}</span> },
          { key: 'amt', header: 'Amount', render: (r) => <span className="font-extrabold">{formatINR(r.amount)}</span> },
          {
            key: 'status',
            header: 'Status',
            render: (r) => (
              <NeuBadge
                tone={
                  r.status === 'PROCESSED' || r.status === 'APPROVED'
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
          { key: 'date', header: 'Requested', render: (r) => formatDateTime(r.createdAt) },
          {
            key: 'actions',
            header: 'Actions',
            render: (r) =>
              r.status === 'PENDING' ? (
                <div className="flex flex-wrap gap-2 justify-end">
                  {(r.type === 'RETURN' || r.type === 'REPLACEMENT') && (
                    <NeuButton
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        const res = paymentService.approveRefund(
                          r.id,
                          session?.userId ?? 'usr_admin_1',
                          session?.name ?? 'Admin',
                          'Approved with inventory restock',
                          { restockReturnedItems: true }
                        );
                        if (res.ok) {
                          refresh();
                          toast.success(`Approved & restocked items for ${r.orderNumber}`);
                        } else toast.error(res.error);
                      }}
                    >
                      <Check className="h-3.5 w-3.5" /> Approve &amp; Restock
                    </NeuButton>
                  )}
                  <NeuButton
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      const res = paymentService.approveRefund(
                        r.id,
                        session?.userId ?? 'usr_admin_1',
                        session?.name ?? 'Admin'
                      );
                      if (res.ok) {
                        refresh();
                        toast.success(`Approved demo refund for ${r.orderNumber}`);
                      } else toast.error(res.error);
                    }}
                  >
                    <Check className="h-3.5 w-3.5" /> Approve
                  </NeuButton>
                  <NeuButton
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      paymentService.rejectRefund(
                        r.id,
                        session?.userId ?? 'usr_admin_1',
                        session?.name ?? 'Admin',
                        'Rejected by Admin review'
                      );
                      refresh();
                      toast.info('Refund rejected');
                    }}
                  >
                    <X className="h-3.5 w-3.5" /> Reject
                  </NeuButton>
                </div>
              ) : (
                <span className="text-xs text-[var(--qm-text-muted)]">Reviewed</span>
              ),
          },
        ]}
      />
    </div>
  );
}
