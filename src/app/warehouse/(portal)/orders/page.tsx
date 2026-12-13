'use client';

import { Play } from 'lucide-react';
import { toast } from 'sonner';
import { orderService, warehouseService } from '@/services';
import { formatDateTime, formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuButton, NeuTable, OrderStatusBadge } from '@/components/ui';

export default function WarehouseOrdersPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);
  void revision;

  const orders = orderService
    .getAll()
    .filter((o) =>
      ['CONFIRMED', 'ACCEPTED', 'PROCESSING', 'PICKING', 'PACKING', 'READY_FOR_PICKUP'].includes(
        o.status
      )
    );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Incoming Dark Store Orders</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Move confirmed or seller-accepted orders into the Picking Queue.
        </p>
      </div>

      <NeuTable
        data={orders}
        keyExtractor={(o) => o.id}
        columns={[
          { key: 'num', header: 'Order #', render: (o) => <span className="font-mono font-bold">{o.orderNumber}</span> },
          { key: 'cust', header: 'Customer', render: (o) => o.customerName },
          { key: 'items', header: 'Items', render: (o) => `${o.items.length} SKU(s)` },
          { key: 'amt', header: 'Value', render: (o) => formatINR(o.totalAmount) },
          { key: 'status', header: 'Status', render: (o) => <OrderStatusBadge status={o.status} /> },
          { key: 'time', header: 'Created', render: (o) => formatDateTime(o.createdAt) },
          {
            key: 'action',
            header: 'Action',
            render: (o) =>
              ['CONFIRMED', 'ACCEPTED', 'PROCESSING'].includes(o.status) ? (
                <NeuButton
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    const res = warehouseService.startPicking(o.id, {
                      id: session?.userId ?? 'usr_warehouse_1',
                      role: 'WAREHOUSE',
                    });
                    if (!res.ok) toast.error(res.error);
                    else {
                      refresh();
                      toast.success(`${o.orderNumber} moved to Picking Queue`);
                    }
                  }}
                >
                  <Play className="h-3.5 w-3.5" /> Start Picking
                </NeuButton>
              ) : (
                <span className="text-xs text-[var(--qm-text-muted)]">In Workflow</span>
              ),
          },
        ]}
      />
    </div>
  );
}
