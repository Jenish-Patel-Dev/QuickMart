'use client';

import { useState } from 'react';
import { Eye, Search, Truck } from 'lucide-react';
import { toast } from 'sonner';
import { deliveryService, orderService } from '@/services';
import { formatDateTime, formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import {
  NeuBadge,
  NeuButton,
  NeuInput,
  NeuModal,
  NeuSelect,
  NeuTable,
  OrderStatusBadge,
} from '@/components/ui';
import type { Order } from '@/types';

export default function AdminOrdersPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [assignPartnerId, setAssignPartnerId] = useState('');

  void revision;

  const riders = deliveryService.getAll().filter((r) => r.approvalStatus === 'APPROVED');
  const orders = orderService.getAll().filter((o) => {
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q ||
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'ALL' || o.status === statusFilter;
    return matchesQ && matchesStatus;
  });

  const handleAssignRider = () => {
    if (!selectedOrder || !assignPartnerId) {
      toast.error('Select a delivery partner');
      return;
    }
    const res = deliveryService.assignOrderToPartner(selectedOrder.id, assignPartnerId, {
      id: session?.userId ?? 'usr_admin_1',
      role: 'ADMIN',
    });
    if (!res.ok) toast.error(res.error);
    else {
      refresh();
      setSelectedOrder(orderService.getById(selectedOrder.id) ?? null);
      toast.success('Delivery partner assigned!');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Order Management</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Inspect marketplace orders, assign delivery partners, and manage cancellations.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <NeuInput
            placeholder="Search by order # or customer name..."
            leftIcon={<Search className="h-4 w-4" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <NeuSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="ALL">All Statuses</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="ACCEPTED">Accepted</option>
          <option value="PICKING">Picking</option>
          <option value="PACKING">Packing</option>
          <option value="READY_FOR_PICKUP">Ready for Pickup</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
        </NeuSelect>
      </div>

      <NeuTable
        data={orders}
        keyExtractor={(o) => o.id}
        columns={[
          {
            key: 'num',
            header: 'Order #',
            render: (o) => <span className="font-mono font-bold">{o.orderNumber}</span>,
          },
          {
            key: 'customer',
            header: 'Customer',
            render: (o) => (
              <div>
                <p className="font-bold text-xs">{o.customerName}</p>
                <p className="text-[11px] text-[var(--qm-text-muted)]">
                  {o.deliveryAddress.city} ({o.deliveryAddress.pincode})
                </p>
              </div>
            ),
          },
          { key: 'total', header: 'Amount', render: (o) => formatINR(o.totalAmount) },
          {
            key: 'payment',
            header: 'Payment',
            render: (o) => (
              <NeuBadge tone={o.paymentStatus === 'PAID' ? 'success' : 'warning'}>
                {o.paymentStatus}
              </NeuBadge>
            ),
          },
          { key: 'status', header: 'Status', render: (o) => <OrderStatusBadge status={o.status} /> },
          {
            key: 'actions',
            header: 'Action',
            render: (o) => (
              <NeuButton
                size="sm"
                variant="secondary"
                onClick={() => {
                  setSelectedOrder(o);
                  setAssignPartnerId(riders[0]?.id ?? '');
                }}
              >
                <Eye className="h-3.5 w-3.5" /> Manage
              </NeuButton>
            ),
          },
        ]}
      />

      <NeuModal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Order ${selectedOrder?.orderNumber ?? ''}`}
        size="lg"
      >
        {selectedOrder && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <OrderStatusBadge status={selectedOrder.status} />
              <span className="text-xs font-mono text-[var(--qm-text-muted)]">
                {formatDateTime(selectedOrder.createdAt)} · Demo OTP: {selectedOrder.deliveryOtpDemo}
              </span>
            </div>

            <div className="neu-inset-sm rounded-[14px] p-3.5 space-y-1.5 text-xs">
              {selectedOrder.items.map((i) => (
                <div key={i.productId} className="flex justify-between">
                  <span>
                    {i.quantity}× {i.productName} ({i.sellerName})
                  </span>
                  <span className="font-bold">{formatINR(i.lineTotal)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2 border-t border-[var(--qm-border-subtle)] font-extrabold text-sm">
                <span>Total</span>
                <span>{formatINR(selectedOrder.totalAmount)}</span>
              </div>
            </div>

            {selectedOrder.status === 'READY_FOR_PICKUP' && (
              <div className="neu-raised-sm rounded-[16px] p-4 space-y-3">
                <p className="text-xs font-bold uppercase text-[var(--qm-primary)] flex items-center gap-1.5">
                  <Truck className="h-4 w-4" /> Assign Delivery Partner
                </p>
                <div className="flex gap-2.5">
                  <div className="flex-1">
                    <NeuSelect
                      value={assignPartnerId}
                      onChange={(e) => setAssignPartnerId(e.target.value)}
                    >
                      {riders.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} ({r.zone})
                        </option>
                      ))}
                    </NeuSelect>
                  </div>
                  <NeuButton variant="primary" onClick={handleAssignRider}>
                    Assign
                  </NeuButton>
                </div>
              </div>
            )}

            {['PENDING', 'CONFIRMED', 'ACCEPTED', 'PROCESSING', 'PICKING'].includes(
              selectedOrder.status
            ) && (
              <div className="flex justify-end">
                <NeuButton
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    const res = orderService.transitionOrder(
                      selectedOrder.id,
                      'CANCELLED',
                      { id: session?.userId ?? 'usr_admin_1', role: 'ADMIN' },
                      { cancellationReason: 'Cancelled by Super Admin' }
                    );
                    if (res.ok) {
                      refresh();
                      setSelectedOrder(res.order ?? null);
                      toast.success('Order cancelled');
                    }
                  }}
                >
                  Cancel Order
                </NeuButton>
              </div>
            )}
          </div>
        )}
      </NeuModal>
    </div>
  );
}
