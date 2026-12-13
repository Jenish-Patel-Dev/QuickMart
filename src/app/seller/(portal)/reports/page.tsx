'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { orderService, productService } from '@/services';
import { exportToCsv, formatDateShort, formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuButton, NeuSelect, NeuTable, OrderStatusBadge } from '@/components/ui';

export default function SellerReportsPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const [reportType, setReportType] = useState<'ORDERS' | 'PRODUCTS'>('ORDERS');

  void revision;

  const sellerId = session?.sellerId ?? 'sel_1';
  const orders = orderService.getBySeller(sellerId);
  const products = productService.getBySeller(sellerId);

  const handleExport = () => {
    if (reportType === 'ORDERS') {
      exportToCsv(
        'quickmart-seller-orders.csv',
        orders.map((o) => ({
          orderNumber: o.orderNumber,
          customer: o.customerName,
          status: o.status,
          totalAmount: o.totalAmount,
          date: formatDateShort(o.createdAt),
        }))
      );
    } else {
      exportToCsv(
        'quickmart-seller-products.csv',
        products.map((p) => ({
          sku: p.sku,
          name: p.name,
          mrp: p.mrp,
          sellingPrice: p.sellingPrice,
          stock: p.stock,
          approvalStatus: p.approvalStatus,
        }))
      );
    }
    toast.success('CSV exported!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Seller Reports</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Filterable reports with real CSV file export.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-44">
            <NeuSelect
              value={reportType}
              onChange={(e) => setReportType(e.target.value as 'ORDERS' | 'PRODUCTS')}
            >
              <option value="ORDERS">Orders Report</option>
              <option value="PRODUCTS">Inventory &amp; Products</option>
            </NeuSelect>
          </div>
          <NeuButton variant="primary" onClick={handleExport}>
            <Download className="h-4 w-4" /> Export CSV
          </NeuButton>
        </div>
      </div>

      {reportType === 'ORDERS' ? (
        <NeuTable
          data={orders}
          keyExtractor={(o) => o.id}
          columns={[
            { key: 'num', header: 'Order #', render: (o) => <span className="font-mono font-bold">{o.orderNumber}</span> },
            { key: 'cust', header: 'Customer', render: (o) => o.customerName },
            { key: 'status', header: 'Status', render: (o) => <OrderStatusBadge status={o.status} /> },
            { key: 'amt', header: 'Total', render: (o) => formatINR(o.totalAmount) },
            { key: 'date', header: 'Date', render: (o) => formatDateShort(o.createdAt) },
          ]}
        />
      ) : (
        <NeuTable
          data={products}
          keyExtractor={(p) => p.id}
          columns={[
            { key: 'sku', header: 'SKU', render: (p) => <span className="font-mono">{p.sku}</span> },
            { key: 'name', header: 'Product', render: (p) => <span className="font-bold">{p.name}</span> },
            { key: 'price', header: 'Selling Price', render: (p) => formatINR(p.sellingPrice) },
            { key: 'stock', header: 'Stock', render: (p) => p.stock },
            { key: 'status', header: 'Status', render: (p) => p.approvalStatus },
          ]}
        />
      )}
    </div>
  );
}
