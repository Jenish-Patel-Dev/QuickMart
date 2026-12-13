'use client';

import Link from 'next/link';
import {
  AlertTriangle,
  IndianRupee,
  Package,
  Plus,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { analyticsService, orderService, productService, sellerService } from '@/services';
import { formatDateShort, formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { RevenueAreaChart } from '@/components/shared/Charts';
import {
  NeuBadge,
  NeuButton,
  NeuCard,
  OrderStatusBadge,
  StatCard,
} from '@/components/ui';

export default function SellerDashboardPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  void revision;

  const sellerId = session?.sellerId ?? 'sel_1';
  const seller = sellerService.getById(sellerId);
  const metrics = analyticsService.getSellerMetrics(sellerId);
  const recentOrders = orderService.getBySeller(sellerId).slice(0, 5);
  const lowStock = productService
    .getBySeller(sellerId)
    .filter((p) => p.stock <= 12)
    .slice(0, 5);
  const topProducts = analyticsService.getTopSellingProducts(sellerId);
  const chartData = analyticsService.getRevenueSeries({ sellerId });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">
              {seller?.storeName ?? 'Seller Store'}
            </h2>
            <NeuBadge
              tone={
                seller?.approvalStatus === 'APPROVED'
                  ? 'success'
                  : seller?.approvalStatus === 'PENDING'
                    ? 'warning'
                    : 'danger'
              }
            >
              {seller?.approvalStatus ?? 'PENDING'}
            </NeuBadge>
          </div>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Commission Rate: {seller?.commissionRate ?? 12}% · KYC: {seller?.kycStatus}
          </p>
        </div>

        <div className="flex gap-2.5">
          <Link href="/seller/products/new">
            <NeuButton variant="primary">
              <Plus className="h-4 w-4" /> Add Product
            </NeuButton>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Gross Sales"
          value={formatINR(metrics.totalSales)}
          sublabel={`${metrics.totalOrders} total order(s)`}
          icon={<IndianRupee className="h-5 w-5" />}
          tone="primary"
        />
        <StatCard
          label="Estimated Payout"
          value={formatINR(metrics.estimatedPayout)}
          sublabel={`After ${formatINR(metrics.commission)} commission`}
          icon={<TrendingUp className="h-5 w-5" />}
          tone="success"
        />
        <StatCard
          label="Pending Orders"
          value={metrics.pendingOrders}
          sublabel={`${metrics.completedOrders} completed · ${metrics.cancelledOrders} cancelled`}
          icon={<ShoppingBag className="h-5 w-5" />}
          tone="info"
        />
        <StatCard
          label="Low Stock SKUs"
          value={metrics.lowStockCount}
          sublabel={`Out of ${metrics.productCount} listed products`}
          icon={<AlertTriangle className="h-5 w-5" />}
          tone={metrics.lowStockCount > 0 ? 'warning' : 'success'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <RevenueAreaChart title="Your Store Revenue Trend" data={chartData} />
        </div>

        <div className="lg:col-span-4">
          <NeuCard variant="raised" padding="md" className="space-y-4 h-full">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--qm-text)]">Top Selling Products</h3>
              <Package className="h-4 w-4 text-[var(--qm-primary)]" />
            </div>
            {topProducts.length === 0 ? (
              <p className="text-xs text-[var(--qm-text-muted)]">No sales recorded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {topProducts.map((tp) => (
                  <div
                    key={tp.name}
                    className="neu-inset-sm rounded-[12px] p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--qm-text)] truncate">{tp.name}</p>
                      <p className="text-[11px] text-[var(--qm-text-muted)]">{tp.units} units sold</p>
                    </div>
                    <span className="text-xs font-extrabold text-[var(--qm-primary)] shrink-0">
                      {formatINR(tp.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </NeuCard>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <NeuCard variant="raised" padding="md" className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--qm-text)]">Recent Seller Orders</h3>
              <Link href="/seller/orders" className="text-xs font-bold text-[var(--qm-primary)] hover:underline">
                Manage All →
              </Link>
            </div>
            {recentOrders.length === 0 ? (
              <p className="text-xs text-[var(--qm-text-muted)]">No orders yet.</p>
            ) : (
              <div className="space-y-2.5">
                {recentOrders.map((o) => (
                  <div
                    key={o.id}
                    className="neu-inset-sm rounded-[14px] p-3 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-xs font-mono font-bold text-[var(--qm-text)]">
                        {o.orderNumber} · {o.customerName}
                      </p>
                      <p className="text-[11px] text-[var(--qm-text-muted)]">
                        {formatDateShort(o.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <OrderStatusBadge status={o.status} />
                      <span className="text-xs font-extrabold">{formatINR(o.totalAmount)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </NeuCard>
        </div>

        <div className="lg:col-span-5">
          <NeuCard variant="raised" padding="md" className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--qm-text)]">Low-Stock Alerts</h3>
              <Link href="/seller/inventory" className="text-xs font-bold text-[var(--qm-primary)] hover:underline">
                Adjust Stock →
              </Link>
            </div>
            {lowStock.length === 0 ? (
              <p className="text-xs text-[var(--qm-text-muted)]">All SKUs are well-stocked.</p>
            ) : (
              <div className="space-y-2.5">
                {lowStock.map((p) => (
                  <div
                    key={p.id}
                    className="neu-inset-sm rounded-[14px] p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--qm-text)] truncate">{p.name}</p>
                      <p className="text-[11px] font-mono text-[var(--qm-text-muted)]">{p.sku}</p>
                    </div>
                    <NeuBadge tone={p.stock === 0 ? 'danger' : 'warning'}>
                      {p.stock} left
                    </NeuBadge>
                  </div>
                ))}
              </div>
            )}
          </NeuCard>
        </div>
      </div>
    </div>
  );
}
