'use client';

import Link from 'next/link';
import {
  AlertTriangle,
  Boxes,
  CalendarClock,
  ClipboardCheck,
  PackageOpen,
  Truck,
} from 'lucide-react';
import { analyticsService, warehouseService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuButton, NeuCard, StatCard } from '@/components/ui';

export default function WarehouseDashboardPage() {
  const revision = useQuickMartStore((s) => s.revision);
  void revision;

  const m = analyticsService.getWarehouseMetrics();
  const nearExpiry = warehouseService.getNearExpiryBatches(21);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Dark Store Operations</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Manage picking, packing, dispatch staging, stock transfers &amp; batch expiries.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Incoming Orders"
          value={m.incomingOrders}
          sublabel="Confirmed / Accepted"
          icon={<Boxes className="h-5 w-5" />}
          tone="info"
        />
        <StatCard
          label="Picking Queue"
          value={m.pickingQueue}
          sublabel="In-aisle picking"
          icon={<ClipboardCheck className="h-5 w-5" />}
          tone="warning"
        />
        <StatCard
          label="Packing & Dispatch"
          value={`${m.packingQueue} / ${m.readyDispatch}`}
          sublabel="Packing / Ready for rider"
          icon={<PackageOpen className="h-5 w-5" />}
          tone="primary"
        />
        <StatCard
          label="Low / Out of Stock"
          value={`${m.lowStockSkus} / ${m.outOfStockSkus}`}
          sublabel={`${m.totalUnitsInStock} total units stocked`}
          icon={<AlertTriangle className="h-5 w-5" />}
          tone={m.outOfStockSkus > 0 ? 'danger' : 'warning'}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <NeuCard variant="raised" padding="md" className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold">
            <ClipboardCheck className="h-4 w-4 text-[var(--qm-primary)]" /> Picking Station
          </div>
          <p className="text-xs text-[var(--qm-text-muted)]">
            {m.pickingQueue} order(s) currently being picked in aisles.
          </p>
          <Link href="/warehouse/picking">
            <NeuButton size="sm" variant="primary">Open Picking Queue</NeuButton>
          </Link>
        </NeuCard>

        <NeuCard variant="raised" padding="md" className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Truck className="h-4 w-4 text-[var(--qm-info)]" /> Packing &amp; Dispatch
          </div>
          <p className="text-xs text-[var(--qm-text-muted)]">
            {m.packingQueue} order(s) awaiting sealing and dispatch staging.
          </p>
          <Link href="/warehouse/packing">
            <NeuButton size="sm" variant="secondary">Open Packing Queue</NeuButton>
          </Link>
        </NeuCard>

        <NeuCard variant="raised" padding="md" className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold">
            <CalendarClock className="h-4 w-4 text-amber-500" /> Expiry Alerts
          </div>
          <p className="text-xs text-[var(--qm-text-muted)]">
            {nearExpiry.length} batch(es) expiring within 21 days.
          </p>
          <Link href="/warehouse/expiry">
            <NeuButton size="sm" variant="default">Inspect Batches</NeuButton>
          </Link>
        </NeuCard>
      </div>
    </div>
  );
}
