'use client';

import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { inventoryService, productService, warehouseService } from '@/services';
import { exportToCsv, formatDateShort } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuButton, NeuTable } from '@/components/ui';

export default function WarehouseReportsPage() {
  const revision = useQuickMartStore((s) => s.revision);
  void revision;

  const prodMap = new Map(productService.getAllRaw().map((p) => [p.id, p]));
  const whMap = new Map(warehouseService.getAll().map((w) => [w.id, w.name]));
  const inventory = inventoryService.getAll();

  const handleExport = () => {
    exportToCsv(
      'quickmart-warehouse-inventory.csv',
      inventory.map((r) => ({
        batchCode: r.batchCode,
        product: prodMap.get(r.productId)?.name ?? r.productId,
        warehouse: whMap.get(r.warehouseId) ?? r.warehouseId,
        availableQuantity: r.availableQuantity,
        reservedQuantity: r.reservedQuantity,
        expiryDate: r.expiryDate ? formatDateShort(r.expiryDate) : 'N/A',
      }))
    );
    toast.success('Warehouse inventory CSV exported!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Warehouse Reports</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Export live dark store inventory snapshots to CSV.
          </p>
        </div>
        <NeuButton variant="primary" onClick={handleExport}>
          <Download className="h-4 w-4" /> Export Inventory CSV
        </NeuButton>
      </div>

      <NeuTable
        data={inventory}
        keyExtractor={(r) => r.id}
        columns={[
          { key: 'batch', header: 'Batch', render: (r) => <span className="font-mono">{r.batchCode}</span> },
          { key: 'prod', header: 'Product', render: (r) => prodMap.get(r.productId)?.name ?? r.productId },
          { key: 'wh', header: 'Hub', render: (r) => whMap.get(r.warehouseId) ?? r.warehouseId },
          { key: 'avail', header: 'Available', render: (r) => r.availableQuantity },
          { key: 'res', header: 'Reserved', render: (r) => r.reservedQuantity },
        ]}
      />
    </div>
  );
}
