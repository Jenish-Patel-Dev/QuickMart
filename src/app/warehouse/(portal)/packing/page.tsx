'use client';

import { PackageCheck } from 'lucide-react';
import { toast } from 'sonner';
import { orderService, warehouseService } from '@/services';
import { formatDateTime } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { EmptyState, NeuButton, NeuCard, OrderStatusBadge } from '@/components/ui';

export default function WarehousePackingPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);
  void revision;

  const packingOrders = orderService.getAll().filter((o) => o.status === 'PACKING');
  const readyOrders = orderService.getAll().filter((o) => o.status === 'READY_FOR_PICKUP');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Packing &amp; Dispatch Staging</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Seal packed baskets and mark them Ready for Pickup by Delivery Partners.
        </p>
      </div>

      {packingOrders.length === 0 ? (
        <EmptyState
          title="No orders in packing queue"
          description="Complete picking on an order to pack and stage it for rider pickup."
        />
      ) : (
        <div className="space-y-4">
          {packingOrders.map((order) => (
            <NeuCard key={order.id} variant="raised" padding="md" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-extrabold text-base">{order.orderNumber}</span>
                  <p className="text-xs text-[var(--qm-text-muted)]">
                    {order.customerName} · {order.items.length} item(s) · {formatDateTime(order.createdAt)}
                  </p>
                </div>
                <OrderStatusBadge status={order.status} />
              </div>

              <div className="flex flex-wrap gap-2">
                {order.items.map((item) => (
                  <span key={item.productId} className="neu-inset-sm rounded-full px-3 py-1 text-xs font-semibold">
                    {item.quantity}× {item.productName}
                  </span>
                ))}
              </div>

              <div className="flex justify-end">
                <NeuButton
                  variant="primary"
                  onClick={() => {
                    const res = warehouseService.completePackingAndReady(order.id, {
                      id: session?.userId ?? 'usr_warehouse_1',
                      role: 'WAREHOUSE',
                    });
                    if (!res.ok) toast.error(res.error);
                    else {
                      refresh();
                      toast.success(`${order.orderNumber} marked READY FOR PICKUP!`);
                    }
                  }}
                >
                  <PackageCheck className="h-4 w-4" /> Confirm Pack &amp; Mark Ready for Dispatch
                </NeuButton>
              </div>
            </NeuCard>
          ))}
        </div>
      )}

      {readyOrders.length > 0 && (
        <div className="space-y-3 pt-4">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-[var(--qm-text-muted)]">
            Staged &amp; Awaiting Rider Pickup ({readyOrders.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {readyOrders.map((o) => (
              <NeuCard key={o.id} variant="inset" padding="sm" className="flex items-center justify-between">
                <div>
                  <p className="font-mono font-bold text-sm">{o.orderNumber}</p>
                  <p className="text-xs text-[var(--qm-text-muted)]">{o.customerName}</p>
                </div>
                <OrderStatusBadge status={o.status} />
              </NeuCard>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
