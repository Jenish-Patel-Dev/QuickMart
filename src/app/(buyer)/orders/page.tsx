'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Package, RotateCcw, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { orderService } from '@/services';
import { formatDateTime, formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import {
  EmptyState,
  NeuBadge,
  NeuButton,
  NeuCard,
  NeuSkeleton,
  NeuTabs,
  OrderStatusBadge,
} from '@/components/ui';

export default function BuyerOrdersPage() {
  const router = useRouter();
  const hydrated = useQuickMartStore((s) => s.hydrated);
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);
  const [tab, setTab] = useState('ALL');

  void revision;

  if (!hydrated) {
    return <NeuSkeleton className="h-80 w-full rounded-[24px]" />;
  }

  const allOrders = session
    ? orderService.getByCustomer(session.userId)
    : orderService.getByCustomer('usr_buyer_1');

  const filtered = allOrders.filter((o) => {
    if (tab === 'ACTIVE') return !['DELIVERED', 'CANCELLED', 'REFUNDED'].includes(o.status);
    if (tab === 'DELIVERED') return o.status === 'DELIVERED';
    if (tab === 'CANCELLED') return ['CANCELLED', 'RETURN_REQUESTED', 'RETURNED', 'REFUNDED'].includes(o.status);
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--qm-text)]">My Orders</h1>
          <p className="text-sm text-[var(--qm-text-muted)]">
            {session ? `Orders for ${session.name}` : 'Previewing Demo Buyer orders (Sign in for your personal account)'}
          </p>
        </div>

        <NeuTabs
          activeTab={tab}
          onChange={setTab}
          tabs={[
            { id: 'ALL', label: 'All', badge: allOrders.length },
            {
              id: 'ACTIVE',
              label: 'Active',
              badge: allOrders.filter((o) => !['DELIVERED', 'CANCELLED', 'REFUNDED'].includes(o.status)).length,
            },
            {
              id: 'DELIVERED',
              label: 'Delivered',
              badge: allOrders.filter((o) => o.status === 'DELIVERED').length,
            },
            { id: 'CANCELLED', label: 'Cancelled / Returns' },
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Package className="h-7 w-7" />}
          title="No orders in this view"
          description="Place an order from the storefront to track live status updates here."
          action={
            <Link href="/products">
              <NeuButton variant="primary">Shop Groceries</NeuButton>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <NeuCard key={order.id} variant="raised-sm" padding="md" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--qm-border-subtle)]">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono font-extrabold text-sm text-[var(--qm-text)]">
                      {order.orderNumber}
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="text-xs text-[var(--qm-text-muted)]">
                    Placed {formatDateTime(order.createdAt)} · {order.items.length} item(s)
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-lg font-extrabold text-[var(--qm-text)]">
                    {formatINR(order.totalAmount)}
                  </p>
                  <NeuBadge tone="neutral">{order.paymentMethod.replace('_DEMO', ' Demo')}</NeuBadge>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 overflow-x-auto">
                  {order.items.slice(0, 4).map((item) => (
                    <div
                      key={item.productId}
                      className="neu-inset-sm rounded-[12px] p-1.5 flex items-center gap-2 shrink-0"
                    >
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="h-9 w-9 rounded-[8px] object-cover"
                      />
                      <span className="text-xs font-semibold pr-1.5">
                        {item.quantity}× {item.productName.slice(0, 18)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2.5">
                  <NeuButton
                    size="sm"
                    variant="default"
                    onClick={() => {
                      const res = orderService.reorderToCart(order.id);
                      refresh();
                      if (res.ok) {
                        toast.success(`Added ${res.added} item(s) to cart`);
                        router.push('/cart');
                      } else {
                        toast.error('Items are currently out of stock');
                      }
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reorder
                  </NeuButton>
                  <Link href={`/orders/${order.id}`}>
                    <NeuButton size="sm" variant="primary">
                      Track &amp; Details <ArrowRight className="h-3.5 w-3.5" />
                    </NeuButton>
                  </Link>
                </div>
              </div>
            </NeuCard>
          ))}
        </div>
      )}
    </div>
  );
}
