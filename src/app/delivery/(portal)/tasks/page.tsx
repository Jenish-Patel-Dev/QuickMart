'use client';

import { useRouter } from 'next/navigation';
import { Check, MapPin, Package, X } from 'lucide-react';
import { toast } from 'sonner';
import { deliveryService, orderService, warehouseService } from '@/services';
import { formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { EmptyState, NeuBadge, NeuButton, NeuCard, OrderStatusBadge } from '@/components/ui';

export default function DeliveryTasksPage() {
  const router = useRouter();
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);
  void revision;

  const partnerId = session?.deliveryPartnerId ?? 'del_1';
  const whMap = new Map(warehouseService.getAll().map((w) => [w.id, w]));
  const orders = orderService.getAll().filter(
    (o) =>
      o.status === 'READY_FOR_PICKUP' ||
      (o.deliveryPartnerId === partnerId &&
        ['ASSIGNED', 'PICKED_UP', 'OUT_FOR_DELIVERY'].includes(o.status))
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Delivery Tasks</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Accept orders ready at Dark Stores or manage your assigned pickups.
        </p>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="No pending delivery tasks"
          description="Orders packed by Warehouse appear here automatically as Ready for Pickup."
        />
      ) : (
        <div className="space-y-4">
          {orders.map((o) => {
            const wh = whMap.get(o.warehouseId);
            const isAssignedToMe = o.deliveryPartnerId === partnerId;

            return (
              <NeuCard key={o.id} variant="raised-sm" padding="md" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono font-extrabold text-base">{o.orderNumber}</span>
                    <OrderStatusBadge status={o.status} />
                  </div>
                  <NeuBadge tone="primary">Est. Payout: ₹45</NeuBadge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="neu-inset-sm rounded-[14px] p-3 space-y-1">
                    <p className="font-bold uppercase text-[var(--qm-primary)]">Pickup Dark Store</p>
                    <p className="font-bold text-sm">{wh?.name ?? 'Koramangala Dark Store'}</p>
                    <p className="text-[var(--qm-text-muted)]">{wh?.address}</p>
                  </div>
                  <div className="neu-inset-sm rounded-[14px] p-3 space-y-1">
                    <p className="font-bold uppercase text-[var(--qm-info)] flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> Dropoff Customer
                    </p>
                    <p className="font-bold text-sm">
                      {o.customerName} · {formatINR(o.totalAmount)} ({o.paymentMethod === 'COD' ? 'Collect Cash' : 'Prepaid'})
                    </p>
                    <p className="text-[var(--qm-text-muted)]">
                      {o.deliveryAddress.line1}, {o.deliveryAddress.city} - {o.deliveryAddress.pincode}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-2.5">
                  {o.status === 'READY_FOR_PICKUP' && (
                    <NeuButton
                      variant="primary"
                      onClick={() => {
                        const res = deliveryService.acceptTask(o.id, partnerId);
                        if (!res.ok) toast.error(res.error);
                        else {
                          refresh();
                          toast.success(`Accepted delivery ${o.orderNumber}!`);
                          router.push('/delivery/active-order');
                        }
                      }}
                    >
                      <Check className="h-4 w-4" /> Accept Delivery Task
                    </NeuButton>
                  )}

                  {isAssignedToMe && o.status === 'ASSIGNED' && (
                    <>
                      <NeuButton
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          const res = deliveryService.rejectTask(o.id, partnerId, 'Rider unavailable');
                          if (!res.ok) toast.error(res.error);
                          else {
                            refresh();
                            toast.info('Task returned to pickup pool');
                          }
                        }}
                      >
                        <X className="h-4 w-4" /> Reject
                      </NeuButton>
                      <NeuButton
                        variant="primary"
                        onClick={() => router.push('/delivery/active-order')}
                      >
                        Proceed to Pickup →
                      </NeuButton>
                    </>
                  )}

                  {isAssignedToMe && ['PICKED_UP', 'OUT_FOR_DELIVERY'].includes(o.status) && (
                    <NeuButton variant="primary" onClick={() => router.push('/delivery/active-order')}>
                      Continue Active Delivery →
                    </NeuButton>
                  )}
                </div>
              </NeuCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
