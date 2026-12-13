'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import {
  analyticsService,
  deliveryService,
  orderService,
  paymentService,
  sellerService,
} from '@/services';
import { exportToCsv, formatDateShort, formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { CategoryBarChart, RevenueAreaChart } from '@/components/shared/Charts';
import { NeuButton, NeuSelect, NeuTable, OrderStatusBadge } from '@/components/ui';

type ReportTab = 'ORDERS' | 'SELLERS' | 'DELIVERY' | 'PAYMENTS';

export default function AdminReportsPage() {
  const revision = useQuickMartStore((s) => s.revision);
  const [tab, setTab] = useState<ReportTab>('ORDERS');
  const [days, setDays] = useState<number>(0);
  void revision;

  const cutoff = days > 0 ? Date.now() - days * 86400_000 : 0;
  const orders = orderService
    .getAll()
    .filter((o) => !cutoff || new Date(o.createdAt).getTime() >= cutoff);
  const sellers = sellerService.getAll();
  const riders = deliveryService.getAll();
  const payments = paymentService
    .getTransactions()
    .filter((p) => !cutoff || new Date(p.createdAt).getTime() >= cutoff);

  const revSeries = analyticsService.getRevenueSeries({ days });
  const catPerf = analyticsService.getCategoryPerformance({ days });

  const handleExport = () => {
    if (tab === 'ORDERS') {
      exportToCsv(
        'quickmart-orders-report.csv',
        orders.map((o) => ({
          orderNumber: o.orderNumber,
          customer: o.customerName,
          status: o.status,
          paymentMethod: o.paymentMethod,
          totalAmount: o.totalAmount,
          date: formatDateShort(o.createdAt),
        }))
      );
    } else if (tab === 'SELLERS') {
      exportToCsv(
        'quickmart-sellers-report.csv',
        sellers.map((s) => {
          const f = sellerService.getFinancialSummary(s.id);
          return {
            storeName: s.storeName,
            status: s.approvalStatus,
            commissionRate: s.commissionRate,
            grossSales: f.grossSales,
            netEarnings: f.netEarnings,
          };
        })
      );
    } else if (tab === 'DELIVERY') {
      exportToCsv(
        'quickmart-delivery-report.csv',
        riders.map((r) => ({
          name: r.name,
          zone: r.zone,
          completedDeliveries: r.completedDeliveries,
          totalEarnings: r.totalEarnings,
          rating: r.rating,
        }))
      );
    } else {
      exportToCsv(
        'quickmart-payments-report.csv',
        payments.map((p) => ({
          reference: p.demoReference,
          orderNumber: p.orderNumber,
          method: p.method,
          type: p.type,
          amount: p.amount,
          status: p.status,
        }))
      );
    }
    toast.success(`Exported ${tab.toLowerCase()} CSV`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Reports &amp; Analytics</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Interactive charts and filtered CSV exports across all platform operations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-36">
            <NeuSelect value={String(days)} onChange={(e) => setDays(Number(e.target.value))}>
              <option value="0">All Time</option>
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
            </NeuSelect>
          </div>
          <div className="w-48">
            <NeuSelect value={tab} onChange={(e) => setTab(e.target.value as ReportTab)}>
              <option value="ORDERS">Orders Report</option>
              <option value="SELLERS">Sellers Report</option>
              <option value="DELIVERY">Delivery Partners</option>
              <option value="PAYMENTS">Payments Report</option>
            </NeuSelect>
          </div>
          <NeuButton variant="primary" onClick={handleExport}>
            <Download className="h-4 w-4" /> Export CSV
          </NeuButton>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueAreaChart title="Revenue Overview" data={revSeries} />
        <CategoryBarChart title="Category Sales" data={catPerf} />
      </div>

      {tab === 'ORDERS' && (
        <NeuTable
          data={orders}
          keyExtractor={(o) => o.id}
          columns={[
            { key: 'num', header: 'Order #', render: (o) => <span className="font-mono font-bold">{o.orderNumber}</span> },
            { key: 'cust', header: 'Customer', render: (o) => o.customerName },
            { key: 'status', header: 'Status', render: (o) => <OrderStatusBadge status={o.status} /> },
            { key: 'amt', header: 'Amount', render: (o) => formatINR(o.totalAmount) },
            { key: 'date', header: 'Date', render: (o) => formatDateShort(o.createdAt) },
          ]}
        />
      )}

      {tab === 'SELLERS' && (
        <NeuTable
          data={sellers}
          keyExtractor={(s) => s.id}
          columns={[
            { key: 'store', header: 'Store', render: (s) => <span className="font-bold">{s.storeName}</span> },
            { key: 'status', header: 'Approval', render: (s) => s.approvalStatus },
            { key: 'rate', header: 'Commission', render: (s) => `${s.commissionRate}%` },
            { key: 'gross', header: 'Gross Sales', render: (s) => formatINR(sellerService.getFinancialSummary(s.id).grossSales) },
          ]}
        />
      )}

      {tab === 'DELIVERY' && (
        <NeuTable
          data={riders}
          keyExtractor={(r) => r.id}
          columns={[
            { key: 'name', header: 'Rider', render: (r) => <span className="font-bold">{r.name}</span> },
            { key: 'zone', header: 'Zone', render: (r) => r.zone },
            { key: 'trips', header: 'Completed Trips', render: (r) => r.completedDeliveries },
            { key: 'earn', header: 'Total Earnings', render: (r) => formatINR(r.totalEarnings) },
          ]}
        />
      )}

      {tab === 'PAYMENTS' && (
        <NeuTable
          data={payments}
          keyExtractor={(p) => p.id}
          columns={[
            { key: 'ref', header: 'Reference', render: (p) => <span className="font-mono">{p.demoReference}</span> },
            { key: 'ord', header: 'Order #', render: (p) => p.orderNumber },
            { key: 'type', header: 'Type', render: (p) => p.type },
            { key: 'amt', header: 'Amount', render: (p) => formatINR(p.amount) },
          ]}
        />
      )}
    </div>
  );
}
