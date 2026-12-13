'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { toast } from 'sonner';
import { orderService, paymentService } from '@/services';
import { formatDateTime, formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuButton, NeuInput, NeuTable, OrderStatusBadge } from '@/components/ui';

export default function SupportOrdersPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);
  const [search, setSearch] = useState('');
  void revision;

  const orders = orderService.getAll().filter((o) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Order Lookup &amp; Assistance</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Cancel eligible orders or initiate a support refund request directly.
        </p>
      </div>

      <NeuInput
        placeholder="Search by order # (e.g. QM-1002) or customer name..."
        leftIcon={<Search className="h-4 w-4" />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <NeuTable
        data={orders}
        keyExtractor={(o) => o.id}
        columns={[
          { key: 'num', header: 'Order #', render: (o) => <span className="font-mono font-bold">{o.orderNumber}</span> },
          { key: 'cust', header: 'Customer', render: (o) => o.customerName },
          { key: 'amt', header: 'Total', render: (o) => formatINR(o.totalAmount) },
          { key: 'status', header: 'Status', render: (o) => <OrderStatusBadge status={o.status} /> },
          { key: 'date', header: 'Date', render: (o) => formatDateTime(o.createdAt) },
          {
            key: 'act',
            header: 'Support Action',
            render: (o) => (
              <div className="flex gap-2 justify-end">
                {['PENDING', 'CONFIRMED', 'ACCEPTED', 'PROCESSING', 'PICKING'].includes(o.status) && (
                  <NeuButton
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      const res = orderService.transitionOrder(
                        o.id,
                        'CANCELLED',
                        { id: session?.userId ?? 'usr_support_1', role: 'SUPPORT' },
                        { cancellationReason: 'Cancelled via Support Assistance' }
                      );
                      if (res.ok) {
                        refresh();
                        toast.success(`Cancelled ${o.orderNumber}`);
                      } else toast.error(res.error);
                    }}
                  >
                    Cancel Order
                  </NeuButton>
                )}
                {o.paymentStatus === 'PAID' && (
                  <NeuButton
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      const res = paymentService.createRefundRequest({
                        orderId: o.id,
                        reason: 'Support-initiated goodwill/issue refund',
                        type: 'SUPPORT_GOODWILL',
                      });
                      if (res.ok) {
                        refresh();
                        toast.success(`Refund queued for ${o.orderNumber}`);
                      } else toast.error(res.error);
                    }}
                  >
                    Queue Refund
                  </NeuButton>
                )}
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
