'use client';

import Link from 'next/link';
import {
  AlertCircle,
  IndianRupee,
  Package,
  RefreshCcw,
  ShoppingBag,
  Store,
  Truck,
  Users,
  Warehouse,
} from 'lucide-react';
import { analyticsService, notificationService, orderService } from '@/services';
import { formatDateShort, formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { CategoryBarChart, RevenueAreaChart } from '@/components/shared/Charts';
import { NeuBadge, NeuButton, NeuCard, OrderStatusBadge, StatCard } from '@/components/ui';

export default function AdminDashboardPage() {
  const revision = useQuickMartStore((s) => s.revision);
  void revision;

  const m = analyticsService.getAdminMetrics();
  const revSeries = analyticsService.getRevenueSeries();
  const catPerf = analyticsService.getCategoryPerformance();
  const recentOrders = orderService.getAll().slice(0, 5);
  const logs = notificationService.getAuditLogs().slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Platform Overview</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Unified real-time metrics computed directly from QuickMart shared localStorage.
        </p>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Platform Revenue"
          value={formatINR(m.totalRevenue)}
          sublabel={`${m.totalOrders} total orders`}
          icon={<IndianRupee className="h-5 w-5" />}
          tone="primary"
        />
        <StatCard
          label="Orders Breakdown"
          value={m.pendingOrders}
          sublabel={`Active · ${m.completedOrders} Delivered · ${m.cancelledOrders} Cancelled`}
          icon={<ShoppingBag className="h-5 w-5" />}
          tone="info"
        />
        <StatCard
          label="Sellers & Customers"
          value={`${m.activeSellers} / ${m.totalSellers}`}
          sublabel={`Active sellers · ${m.totalCustomers} customers`}
          icon={<Store className="h-5 w-5" />}
          tone="success"
        />
        <StatCard
          label="Catalog & Logistics"
          value={m.totalProducts}
          sublabel={`${m.totalWarehouses} warehouses · ${m.activeDeliveryPartners} active riders`}
          icon={<Package className="h-5 w-5" />}
          tone="primary"
        />
      </div>

      {/* Pending Action Alerts */}
      {(m.pendingSellerApprovals > 0 || m.pendingProductApprovals > 0 || m.pendingRefunds > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <NeuCard variant="raised-sm" padding="md" className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-amber-500 shrink-0" />
              <div>
                <p className="text-sm font-bold">{m.pendingSellerApprovals} Pending Seller(s)</p>
                <p className="text-xs text-[var(--qm-text-muted)]">Awaiting KYC approval</p>
              </div>
            </div>
            <Link href="/admin/sellers">
              <NeuButton size="sm" variant="secondary">Review</NeuButton>
            </Link>
          </NeuCard>

          <NeuCard variant="raised-sm" padding="md" className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Package className="h-5 w-5 text-blue-500 shrink-0" />
              <div>
                <p className="text-sm font-bold">{m.pendingProductApprovals} Pending Product(s)</p>
                <p className="text-xs text-[var(--qm-text-muted)]">Awaiting catalog publish</p>
              </div>
            </div>
            <Link href="/admin/products">
              <NeuButton size="sm" variant="secondary">Approve</NeuButton>
            </Link>
          </NeuCard>

          <NeuCard variant="raised-sm" padding="md" className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <RefreshCcw className="h-5 w-5 text-rose-500 shrink-0" />
              <div>
                <p className="text-sm font-bold">{m.pendingRefunds} Refund Request(s)</p>
                <p className="text-xs text-[var(--qm-text-muted)]">Awaiting review</p>
              </div>
            </div>
            <Link href="/admin/refunds">
              <NeuButton size="sm" variant="secondary">Process</NeuButton>
            </Link>
          </NeuCard>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueAreaChart title="Platform Revenue Trend" data={revSeries} />
        <CategoryBarChart title="Top Categories by Sales" data={catPerf} />
      </div>

      {/* Recent Orders & Audit Trail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <NeuCard variant="raised" padding="md" className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--qm-text)]">Recent Marketplace Orders</h3>
              <Link href="/admin/orders" className="text-xs font-bold text-[var(--qm-primary)] hover:underline">
                View All →
              </Link>
            </div>
            <div className="space-y-2.5">
              {recentOrders.map((o) => (
                <div
                  key={o.id}
                  className="neu-inset-sm rounded-[14px] p-3 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-mono font-bold">
                      {o.orderNumber} · {o.customerName}
                    </p>
                    <p className="text-[11px] text-[var(--qm-text-muted)]">
                      {formatDateShort(o.createdAt)} · {o.items.length} items
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <OrderStatusBadge status={o.status} />
                    <span className="text-xs font-extrabold">{formatINR(o.totalAmount)}</span>
                  </div>
                </div>
              ))}
            </div>
          </NeuCard>
        </div>

        <div className="lg:col-span-5">
          <NeuCard variant="raised" padding="md" className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--qm-text)]">Recent Admin Activity</h3>
              <div className="flex gap-2 text-[var(--qm-text-muted)]">
                <Users className="h-4 w-4" />
                <Warehouse className="h-4 w-4" />
                <Truck className="h-4 w-4" />
              </div>
            </div>
            <div className="space-y-2.5">
              {logs.map((l) => (
                <div key={l.id} className="neu-inset-sm rounded-[12px] p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <NeuBadge tone="primary">{l.action}</NeuBadge>
                    <span className="text-[10px] text-[var(--qm-text-muted)]">
                      {formatDateShort(l.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--qm-text)]">{l.details}</p>
                </div>
              ))}
            </div>
          </NeuCard>
        </div>
      </div>
    </div>
  );
}
