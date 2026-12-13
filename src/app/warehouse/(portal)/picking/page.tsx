'use client';

import { useState } from 'react';
import { CheckSquare } from 'lucide-react';
import { toast } from 'sonner';
import { orderService, warehouseService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { EmptyState, NeuButton, NeuCard, OrderStatusBadge } from '@/components/ui';

export default function WarehousePickingPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  void revision;

  const pickingOrders = orderService.getAll().filter((o) => o.status === 'PICKING');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Picking Queue</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Verify item availability in aisles and send completed baskets to Packing.
        </p>
      </div>

      {pickingOrders.length === 0 ? (
        <EmptyState
          title="Picking queue is clear"
          description="Start picking on an incoming order from Incoming Orders to process it here."
        />
      ) : (
        <div className="space-y-4">
          {pickingOrders.map((order) => (
            <NeuCard key={order.id} variant="raised" padding="md" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-extrabold text-base">{order.orderNumber}</span>
                  <p className="text-xs text-[var(--qm-text-muted)]">
                    Customer: {order.customerName} · {order.items.length} item(s)
                  </p>
                </div>
                <OrderStatusBadge status={order.status} />
              </div>

              <div className="space-y-2">
                {order.items.map((item) => {
                  const key = `${order.id}_${item.productId}`;
                  const checked = checkedMap[key] ?? true;
                  return (
                    <label
                      key={item.productId}
                      className="neu-inset-sm rounded-[14px] p-3 flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setCheckedMap({ ...checkedMap, [key]: e.target.checked })
                          }
                          className="h-4 w-4 accent-emerald-600"
                        />
                        <img
                          src={item.productImage}
                          alt={item.productName}
                          className="h-10 w-10 rounded-[8px] object-cover"
                        />
                        <div>
                          <p className="text-sm font-bold">{item.productName}</p>
                          <p className="text-xs text-[var(--qm-text-muted)]">{item.unit}</p>
                        </div>
                      </div>
                      <span className="text-sm font-extrabold font-mono">× {item.quantity}</span>
                    </label>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <NeuButton
                  variant="primary"
                  onClick={() => {
                    const res = warehouseService.completePicking(order.id, {
                      id: session?.userId ?? 'usr_warehouse_1',
                      role: 'WAREHOUSE',
                    });
                    if (!res.ok) toast.error(res.error);
                    else {
                      refresh();
                      toast.success(`${order.orderNumber} picked! Moved to Packing Queue.`);
                    }
                  }}
                >
                  <CheckSquare className="h-4 w-4" /> Complete Picking → Send to Packing
                </NeuButton>
              </div>
            </NeuCard>
          ))}
        </div>
      )}
    </div>
  );
}
