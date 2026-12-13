'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  KeyRound,
  MapPin,
  RotateCcw,
  Truck,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { deliveryService, orderService } from '@/services';
import { formatDateTime, formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import {
  ConfirmDialog,
  EmptyState,
  NeuBadge,
  NeuButton,
  NeuCard,
  NeuModal,
  NeuSkeleton,
  NeuTextarea,
  OrderStatusBadge,
} from '@/components/ui';
import type { OrderStatus } from '@/types';

const TRACKING_STEPS: { label: string; statuses: OrderStatus[] }[] = [
  { label: 'Order Confirmed', statuses: ['CONFIRMED', 'ACCEPTED', 'PROCESSING'] },
  { label: 'Preparing & Picking', statuses: ['PICKING'] },
  { label: 'Packed at Dark Store', statuses: ['PACKING', 'READY_FOR_PICKUP'] },
  { label: 'Picked Up by Rider', statuses: ['ASSIGNED', 'PICKED_UP'] },
  { label: 'Out for Delivery', statuses: ['OUT_FOR_DELIVERY'] },
  { label: 'Delivered', statuses: ['DELIVERED'] },
];

export default function BuyerOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const id = String(params?.id ?? '');
  const hydrated = useQuickMartStore((s) => s.hydrated);
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [returnReason, setReturnReason] = useState('');
  const [isReplacement, setIsReplacement] = useState(false);

  void revision;

  if (!hydrated) {
    return <NeuSkeleton className="h-96 w-full rounded-[24px]" />;
  }

  const order = orderService.getById(id);
  if (!order) {
    return (
      <EmptyState
        title="Order not found"
        description="We could not locate this order in localStorage."
        action={
          <Link href="/orders">
            <NeuButton variant="primary">Back to Orders</NeuButton>
          </Link>
        }
      />
    );
  }

  const rider = order.deliveryPartnerId
    ? deliveryService.getById(order.deliveryPartnerId)
    : undefined;

  const canCancel = ['PENDING', 'CONFIRMED', 'ACCEPTED', 'PROCESSING', 'PICKING'].includes(
    order.status
  );
  const canReturn = order.status === 'DELIVERED';

  const currentStepIndex = TRACKING_STEPS.findIndex((step) =>
    step.statuses.includes(order.status)
  );

  const handleCancel = () => {
    const res = orderService.transitionOrder(
      order.id,
      'CANCELLED',
      { id: session?.userId ?? order.customerId, role: 'BUYER' },
      { cancellationReason: 'Cancelled by customer from Order Details' }
    );
    if (!res.ok) toast.error(res.error);
    else {
      refresh();
      toast.success('Order cancelled and stock released.');
    }
  };

  const handleReturnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (returnReason.trim().length < 5) {
      toast.error('Please enter a brief reason');
      return;
    }
    const res = orderService.requestReturnOrReplacement(
      order.id,
      order.customerId,
      returnReason.trim(),
      isReplacement
    );
    if (!res.ok) toast.error(res.error);
    else {
      setReturnOpen(false);
      setReturnReason('');
      refresh();
      toast.success(`${isReplacement ? 'Replacement' : 'Return'} request submitted!`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/orders"
            className="text-xs font-bold text-[var(--qm-primary)] inline-flex items-center gap-1 hover:underline mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to My Orders
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold font-mono text-[var(--qm-text)]">
              {order.orderNumber}
            </h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="text-xs text-[var(--qm-text-muted)] mt-0.5">
            Placed on {formatDateTime(order.createdAt)} · Simulated Tracking (No Real GPS)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/tickets">
            <NeuButton size="sm" variant="default">
              Need Help?
            </NeuButton>
          </Link>
          <NeuButton size="sm" variant="default" onClick={() => setInvoiceOpen(true)}>
            <FileText className="h-4 w-4" /> Invoice
          </NeuButton>
          {canCancel && (
            <NeuButton size="sm" variant="danger" onClick={() => setCancelOpen(true)}>
              <XCircle className="h-4 w-4" /> Cancel Order
            </NeuButton>
          )}
          {canReturn && (
            <NeuButton size="sm" variant="secondary" onClick={() => setReturnOpen(true)}>
              <RotateCcw className="h-4 w-4" /> Return / Replace
            </NeuButton>
          )}
        </div>
      </div>

      {/* Simulated Progress Stepper */}
      {order.status !== 'CANCELLED' && (
        <NeuCard variant="raised" padding="md" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-[var(--qm-text)]">
              Simulated Delivery Progress
            </h2>
            <div className="neu-inset-sm rounded-full px-3 py-1 inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[var(--qm-primary)]">
              <KeyRound className="h-3.5 w-3.5" /> Demo Delivery OTP: {order.deliveryOtpDemo}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {TRACKING_STEPS.map((step, idx) => {
              const reached = currentStepIndex >= idx || order.status === 'DELIVERED';
              const isCurrent = currentStepIndex === idx;
              return (
                <div
                  key={step.label}
                  className={`rounded-[14px] p-3 text-center transition-all ${
                    isCurrent
                      ? 'neu-btn-primary'
                      : reached
                        ? 'neu-inset-sm text-[var(--qm-primary)]'
                        : 'neu-inset-sm opacity-55 text-[var(--qm-text-muted)]'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 mx-auto mb-1" />
                  <p className="text-[11px] font-bold leading-tight">{step.label}</p>
                </div>
              );
            })}
          </div>
        </NeuCard>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          <NeuCard variant="raised" padding="md" className="space-y-4">
            <h2 className="text-base font-extrabold text-[var(--qm-text)]">
              Items ({order.items.length})
            </h2>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className="neu-inset-sm rounded-[14px] p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      className="h-14 w-14 rounded-[10px] object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[var(--qm-text)] truncate">
                        {item.productName}
                      </p>
                      <p className="text-xs text-[var(--qm-text-muted)]">
                        {item.unit} · Seller: {item.sellerName}
                      </p>
                      <p className="text-xs font-semibold text-[var(--qm-primary)]">
                        Qty: {item.quantity} × {formatINR(item.unitPrice)}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-extrabold text-[var(--qm-text)] shrink-0">
                    {formatINR(item.lineTotal)}
                  </p>
                </div>
              ))}
            </div>
          </NeuCard>

          {/* Activity Timeline */}
          <NeuCard variant="raised" padding="md" className="space-y-3">
            <h2 className="text-base font-extrabold text-[var(--qm-text)]">Order Timeline</h2>
            <div className="space-y-2.5">
              {[...order.timeline].reverse().map((ev, i) => (
                <div
                  key={`${ev.timestamp}-${i}`}
                  className="neu-inset-sm rounded-[12px] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-bold text-[var(--qm-text)]">{ev.label}</p>
                    {ev.note && (
                      <p className="text-[11px] text-[var(--qm-text-muted)]">{ev.note}</p>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-[var(--qm-text-muted)]">
                    {formatDateTime(ev.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          </NeuCard>
        </div>

        <div className="lg:col-span-4 space-y-4">
          {rider && (
            <NeuCard variant="raised" padding="md" className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase text-[var(--qm-primary)]">
                <Truck className="h-4 w-4" /> Delivery Partner
              </div>
              <p className="text-sm font-extrabold text-[var(--qm-text)]">{rider.name}</p>
              <p className="text-xs text-[var(--qm-text-muted)]">
                {rider.vehicleType.replace('_', ' ')} · {rider.vehicleNumber}
              </p>
              <p className="text-xs text-[var(--qm-text-muted)]">Phone: {rider.phone}</p>
            </NeuCard>
          )}

          <NeuCard variant="raised" padding="md" className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-[var(--qm-primary)]">
              <MapPin className="h-4 w-4" /> Delivery Address
            </div>
            <p className="text-sm font-bold text-[var(--qm-text)]">
              {order.deliveryAddress.recipientName} ({order.deliveryAddress.label})
            </p>
            <p className="text-xs text-[var(--qm-text-muted)]">
              {order.deliveryAddress.line1}, {order.deliveryAddress.city} -{' '}
              {order.deliveryAddress.pincode}
            </p>
          </NeuCard>

          <NeuCard variant="elevated" padding="md" className="space-y-2 text-sm">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-extrabold text-[var(--qm-text)]">Payment Summary</h3>
              <NeuBadge tone={order.paymentStatus === 'PAID' ? 'success' : 'warning'}>
                {order.paymentStatus}
              </NeuBadge>
            </div>
            <div className="flex justify-between text-xs text-[var(--qm-text-muted)]">
              <span>Subtotal</span>
              <span>{formatINR(order.subtotal)}</span>
            </div>
            {order.couponDiscount > 0 && (
              <div className="flex justify-between text-xs text-emerald-600">
                <span>Coupon ({order.couponCode})</span>
                <span>-{formatINR(order.couponDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-xs text-[var(--qm-text-muted)]">
              <span>Delivery + Handling</span>
              <span>{formatINR(order.deliveryFee + order.handlingFee)}</span>
            </div>
            <div className="flex justify-between text-xs text-[var(--qm-text-muted)]">
              <span>Demo GST</span>
              <span>{formatINR(order.taxAmount)}</span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-[var(--qm-text)] pt-2 border-t border-[var(--qm-border-subtle)]">
              <span>Total</span>
              <span>{formatINR(order.totalAmount)}</span>
            </div>
          </NeuCard>
        </div>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={handleCancel}
        title="Cancel this order?"
        message="This will release reserved inventory and initiate a demo refund request if prepaid."
        confirmLabel="Cancel Order"
      />

      <NeuModal
        open={returnOpen}
        onClose={() => setReturnOpen(false)}
        title="Request Return or Replacement"
      >
        <form onSubmit={handleReturnSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsReplacement(false)}
              className={`p-3 rounded-[14px] text-xs font-bold cursor-pointer ${
                !isReplacement ? 'neu-btn-primary' : 'neu-raised-sm'
              }`}
            >
              Return &amp; Refund
            </button>
            <button
              type="button"
              onClick={() => setIsReplacement(true)}
              className={`p-3 rounded-[14px] text-xs font-bold cursor-pointer ${
                isReplacement ? 'neu-btn-primary' : 'neu-raised-sm'
              }`}
            >
              Item Replacement
            </button>
          </div>
          <NeuTextarea
            label="Reason"
            placeholder="Describe damaged, missing, or incorrect item..."
            value={returnReason}
            onChange={(e) => setReturnReason(e.target.value)}
            required
          />
          <NeuButton type="submit" variant="primary" className="w-full">
            Submit Request
          </NeuButton>
        </form>
      </NeuModal>

      <NeuModal
        open={invoiceOpen}
        onClose={() => setInvoiceOpen(false)}
        title={`Demo Tax Invoice — ${order.orderNumber}`}
        size="lg"
      >
        <div className="space-y-4 text-xs">
          <div className="flex justify-between pb-3 border-b border-[var(--qm-border-subtle)]">
            <div>
              <p className="font-extrabold text-sm text-[var(--qm-text)]">QuickMart Marketplace</p>
              <p className="text-[var(--qm-text-muted)]">Demo Invoice · Not a real GST tax document</p>
            </div>
            <div className="text-right">
              <p className="font-mono font-bold">{order.orderNumber}</p>
              <p className="text-[var(--qm-text-muted)]">{formatDateTime(order.createdAt)}</p>
            </div>
          </div>
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[var(--qm-border-subtle)] text-[var(--qm-text-muted)]">
                <th className="py-2">Item</th>
                <th className="py-2 text-right">Qty</th>
                <th className="py-2 text-right">Rate</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.productId} className="border-b border-[var(--qm-border-subtle)]/50">
                  <td className="py-2 font-medium">{item.productName} ({item.unit})</td>
                  <td className="py-2 text-right">{item.quantity}</td>
                  <td className="py-2 text-right">{formatINR(item.unitPrice)}</td>
                  <td className="py-2 text-right font-bold">{formatINR(item.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex justify-between font-extrabold text-sm pt-2">
            <span>Grand Total ({order.paymentMethod.replace('_DEMO', ' Demo')})</span>
            <span>{formatINR(order.totalAmount)}</span>
          </div>
        </div>
      </NeuModal>
    </div>
  );
}
