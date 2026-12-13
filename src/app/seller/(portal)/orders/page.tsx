'use client';

import { useState } from 'react';
import { Check, PackageCheck, X } from 'lucide-react';
import { toast } from 'sonner';
import { orderService } from '@/services';
import { formatDateTime, formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import {
  EmptyState,
  NeuBadge,
  NeuButton,
  NeuCard,
  NeuModal,
  NeuTabs,
  NeuTextarea,
  OrderStatusBadge,
} from '@/components/ui';
import type { Order, SellerFulfillmentStatus } from '@/types';

export default function SellerOrdersPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const [tab, setTab] = useState('ALL');
  const [rejectOrder, setRejectOrder] = useState<Order | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  void revision;

  const sellerId = session?.sellerId ?? 'sel_1';
  const orders = orderService.getBySeller(sellerId);

  const getGroupStatus = (o: Order): SellerFulfillmentStatus => {
    const grp = o.sellerFulfillments?.[sellerId]?.status;
    if (grp) return grp;
    if (o.status === 'CANCELLED') return 'CANCELLED';
    if (['READY_FOR_PICKUP', 'ASSIGNED', 'PICKED_UP', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(o.status)) return 'READY';
    if (['PROCESSING', 'PICKING', 'PACKING'].includes(o.status)) return 'PREPARING';
    if (o.status === 'ACCEPTED') return 'ACCEPTED';
    return 'PENDING';
  };

  const filtered = orders.filter((o) => {
    const grpStatus = getGroupStatus(o);
    if (tab === 'NEW') return grpStatus === 'PENDING' && o.status !== 'CANCELLED';
    if (tab === 'ACTIVE') return ['ACCEPTED', 'PREPARING', 'READY'].includes(grpStatus) && o.status !== 'DELIVERED';
    if (tab === 'DELIVERED') return o.status === 'DELIVERED';
    if (tab === 'CANCELLED') return grpStatus === 'CANCELLED' || o.status === 'CANCELLED';
    return true;
  });

  const handleFulfillment = (
    orderId: string,
    nextSellerStatus: SellerFulfillmentStatus,
    note?: string
  ) => {
    const res = orderService.updateSellerFulfillment(
      orderId,
      sellerId,
      nextSellerStatus,
      {
        id: session?.userId ?? 'usr_seller_1',
        role: 'SELLER',
        sellerId,
        name: session?.name,
      },
      note
    );
    if (!res.ok) toast.error(res.error);
    else {
      refresh();
      toast.success(`Your fulfillment updated to ${nextSellerStatus}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Seller Orders</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Manage only your store&apos;s items and fulfillment status per parent order.
          </p>
        </div>

        <NeuTabs
          activeTab={tab}
          onChange={setTab}
          tabs={[
            { id: 'ALL', label: 'All', badge: orders.length },
            {
              id: 'NEW',
              label: 'New',
              badge: orders.filter((o) => getGroupStatus(o) === 'PENDING' && o.status !== 'CANCELLED').length,
            },
            { id: 'ACTIVE', label: 'In Progress' },
            { id: 'DELIVERED', label: 'Completed' },
            { id: 'CANCELLED', label: 'Cancelled' },
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No orders in this filter"
          description="Incoming customer orders containing your products will appear here."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const sellerItems = order.items.filter((i) => i.sellerId === sellerId);
            const sellerSubtotal = sellerItems.reduce((s, i) => s + i.lineTotal, 0);
            const grpStatus = getGroupStatus(order);

            return (
              <NeuCard key={order.id} variant="raised-sm" padding="md" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--qm-border-subtle)]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-extrabold text-sm">{order.orderNumber}</span>
                      <OrderStatusBadge status={order.status} />
                      <NeuBadge tone={grpStatus === 'CANCELLED' ? 'danger' : 'info'}>
                        Your Group: {grpStatus}
                      </NeuBadge>
                    </div>
                    <p className="text-xs text-[var(--qm-text-muted)] mt-0.5">
                      Customer: {order.customerName} · {formatDateTime(order.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-[var(--qm-text-muted)]">Your Share</p>
                    <p className="text-lg font-extrabold text-[var(--qm-primary)]">
                      {formatINR(sellerSubtotal)}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  {sellerItems.map((item) => (
                    <div key={item.productId} className="flex justify-between text-xs">
                      <span>
                        {item.quantity}× <strong>{item.productName}</strong> ({item.unit})
                      </span>
                      <span className="font-bold">{formatINR(item.lineTotal)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                  {grpStatus === 'PENDING' && order.status !== 'CANCELLED' && (
                    <>
                      <NeuButton
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          setRejectOrder(order);
                          setRejectReason('');
                        }}
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </NeuButton>
                      <NeuButton
                        size="sm"
                        variant="primary"
                        onClick={() => handleFulfillment(order.id, 'ACCEPTED', 'Accepted by Seller')}
                      >
                        <Check className="h-3.5 w-3.5" /> Accept Order
                      </NeuButton>
                    </>
                  )}
                  {grpStatus === 'ACCEPTED' && (
                    <NeuButton
                      size="sm"
                      variant="primary"
                      onClick={() =>
                        handleFulfillment(order.id, 'PREPARING', 'Seller preparing order items')
                      }
                    >
                      <PackageCheck className="h-3.5 w-3.5" /> Mark Preparing
                    </NeuButton>
                  )}
                  {(grpStatus === 'ACCEPTED' || grpStatus === 'PREPARING') && (
                    <NeuButton
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        handleFulfillment(order.id, 'READY', 'Handed over to Dark Store picking')
                      }
                    >
                      Send to Warehouse Picking
                    </NeuButton>
                  )}
                </div>
              </NeuCard>
            );
          })}
        </div>
      )}

      <NeuModal
        open={Boolean(rejectOrder)}
        onClose={() => setRejectOrder(null)}
        title={`Reject Seller Items — ${rejectOrder?.orderNumber ?? ''}`}
      >
        <div className="space-y-4">
          <NeuTextarea
            label="Rejection Reason"
            placeholder="e.g., Fresh batch unavailable today"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          <div className="flex justify-end gap-3">
            <NeuButton variant="default" onClick={() => setRejectOrder(null)}>
              Cancel
            </NeuButton>
            <NeuButton
              variant="danger"
              onClick={() => {
                if (!rejectOrder) return;
                handleFulfillment(
                  rejectOrder.id,
                  'CANCELLED',
                  rejectReason.trim() || 'Rejected by Seller'
                );
                setRejectOrder(null);
              }}
            >
              Confirm Reject
            </NeuButton>
          </div>
        </div>
      </NeuModal>
    </div>
  );
}
