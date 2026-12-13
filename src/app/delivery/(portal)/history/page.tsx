'use client';

import { orderService } from '@/services';
import { formatDateTime, formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuTable, OrderStatusBadge } from '@/components/ui';

export default function DeliveryHistoryPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  void revision;

  const partnerId = session?.deliveryPartnerId ?? 'del_1';
  const history = orderService
    .getAll()
    .filter((o) => o.deliveryPartnerId === partnerId && o.status === 'DELIVERED');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Delivery History</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Completed hyperlocal trips and earned payouts.
        </p>
      </div>

      <NeuTable
        data={history}
        keyExtractor={(o) => o.id}
        emptyTitle="No completed trips yet"
        emptyDescription="Completed deliveries appear here automatically."
        columns={[
          { key: 'num', header: 'Order #', render: (o) => <span className="font-mono font-bold">{o.orderNumber}</span> },
          { key: 'cust', header: 'Customer', render: (o) => o.customerName },
          { key: 'area', header: 'Area', render: (o) => `${o.deliveryAddress.city} (${o.deliveryAddress.pincode})` },
          { key: 'status', header: 'Status', render: (o) => <OrderStatusBadge status={o.status} /> },
          { key: 'fee', header: 'Rider Fee', render: () => <span className="font-bold text-emerald-600">{formatINR(45)}</span> },
          { key: 'date', header: 'Delivered At', render: (o) => formatDateTime(o.updatedAt) },
        ]}
      />
    </div>
  );
}
