'use client';

import Link from 'next/link';
import { ArrowRight, Bike, CheckCircle2, ClipboardList, IndianRupee, Power } from 'lucide-react';
import { toast } from 'sonner';
import { deliveryService, orderService } from '@/services';
import { formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuButton, NeuCard, OrderStatusBadge, StatCard } from '@/components/ui';

export default function DeliveryDashboardPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);
  void revision;

  const partnerId = session?.deliveryPartnerId ?? 'del_1';
  const partner = deliveryService.getById(partnerId);
  const allOrders = orderService.getAll();
  const readyTasks = allOrders.filter((o) => o.status === 'READY_FOR_PICKUP');
  const activeOrder = allOrders.find(
    (o) =>
      o.deliveryPartnerId === partnerId &&
      ['ASSIGNED', 'PICKED_UP', 'OUT_FOR_DELIVERY'].includes(o.status)
  );

  const toggleOnline = () => {
    const updated = deliveryService.toggleAvailability(partnerId);
    refresh();
    toast.success(updated?.isAvailable ? 'You are now ONLINE for tasks' : 'You are now OFFLINE');
  };

  return (
    <div className="space-y-6">
      <NeuCard variant="elevated" padding="md" className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-extrabold text-[var(--qm-text)]">
              {partner?.name ?? 'Rider'}
            </h2>
            <NeuBadge tone={partner?.isAvailable ? 'success' : 'neutral'}>
              {partner?.isAvailable ? 'ONLINE' : 'OFFLINE'}
            </NeuBadge>
          </div>
          <p className="text-xs text-[var(--qm-text-muted)] mt-1">
            {partner?.vehicleType} ({partner?.vehicleNumber}) · Zone: {partner?.zone}
          </p>
        </div>

        <NeuButton
          variant={partner?.isAvailable ? 'danger' : 'primary'}
          onClick={toggleOnline}
        >
          <Power className="h-4 w-4" />
          {partner?.isAvailable ? 'Go Offline' : 'Go Online'}
        </NeuButton>
      </NeuCard>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Earnings"
          value={formatINR(partner?.totalEarnings ?? 0)}
          sublabel={`Includes ${formatINR(partner?.incentivesEarned ?? 0)} incentives`}
          icon={<IndianRupee className="h-5 w-5" />}
          tone="primary"
        />
        <StatCard
          label="Completed Trips"
          value={partner?.completedDeliveries ?? 0}
          sublabel={`Rating ★ ${partner?.rating.toFixed(1) ?? '4.9'}`}
          icon={<CheckCircle2 className="h-5 w-5" />}
          tone="success"
        />
        <StatCard
          label="Open Pickups"
          value={readyTasks.length}
          sublabel="Ready at Dark Stores"
          icon={<ClipboardList className="h-5 w-5" />}
          tone="info"
        />
        <StatCard
          label="Active Delivery"
          value={activeOrder ? activeOrder.orderNumber : 'None'}
          sublabel={activeOrder ? activeOrder.status.replace(/_/g, ' ') : 'Ready for next task'}
          icon={<Bike className="h-5 w-5" />}
          tone={activeOrder ? 'warning' : 'neutral' as 'primary'}
        />
      </div>

      {activeOrder ? (
        <NeuCard variant="raised" padding="lg" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase text-[var(--qm-primary)]">Current Active Order</p>
              <h3 className="text-xl font-extrabold font-mono text-[var(--qm-text)]">
                {activeOrder.orderNumber}
              </h3>
            </div>
            <OrderStatusBadge status={activeOrder.status} />
          </div>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Deliver to <strong>{activeOrder.customerName}</strong> — {activeOrder.deliveryAddress.line1},{' '}
            {activeOrder.deliveryAddress.city} ({activeOrder.deliveryAddress.pincode})
          </p>
          <Link href="/delivery/active-order">
            <NeuButton variant="primary" size="lg" className="w-full sm:w-auto">
              Open Active Delivery Workflow <ArrowRight className="h-4 w-4" />
            </NeuButton>
          </Link>
        </NeuCard>
      ) : (
        <NeuCard variant="raised" padding="lg" className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[var(--qm-text)]">
              {readyTasks.length} Order(s) Ready for Pickup
            </h3>
            <p className="text-xs text-[var(--qm-text-muted)]">
              Accept a dispatch task from the Dark Store queue.
            </p>
          </div>
          <Link href="/delivery/tasks">
            <NeuButton variant="primary">View Delivery Tasks</NeuButton>
          </Link>
        </NeuCard>
      )}
    </div>
  );
}
