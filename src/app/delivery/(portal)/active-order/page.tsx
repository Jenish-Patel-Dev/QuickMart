'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, KeyRound, MapPin, Navigation, PackageCheck, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { deliveryService, orderService, warehouseService } from '@/services';
import { formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import {
  EmptyState,
  NeuBadge,
  NeuButton,
  NeuCard,
  NeuInput,
  OrderStatusBadge,
} from '@/components/ui';

export default function DeliveryActiveOrderPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);
  const [otpInput, setOtpInput] = useState('');

  void revision;

  const partnerId = session?.deliveryPartnerId ?? 'del_1';
  const activeOrder = orderService
    .getAll()
    .find(
      (o) =>
        o.deliveryPartnerId === partnerId &&
        ['ASSIGNED', 'PICKED_UP', 'OUT_FOR_DELIVERY'].includes(o.status)
    );

  if (!activeOrder) {
    return (
      <EmptyState
        title="No active delivery right now"
        description="Accept a Ready-for-Pickup task to start your next delivery."
        action={
          <Link href="/delivery/tasks">
            <NeuButton variant="primary">Browse Available Tasks</NeuButton>
          </Link>
        }
      />
    );
  }

  const wh = warehouseService.getAll().find((w) => w.id === activeOrder.warehouseId);

  const handleCompleteWithOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const res = deliveryService.completeDeliveryWithOtp(activeOrder.id, partnerId, otpInput);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setOtpInput('');
    refresh();
    toast.success(`Order ${activeOrder.orderNumber} marked DELIVERED! Payout credited.`);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase text-[var(--qm-primary)]">Active Trip</p>
          <h2 className="text-2xl font-extrabold font-mono text-[var(--qm-text)]">
            {activeOrder.orderNumber}
          </h2>
        </div>
        <OrderStatusBadge status={activeOrder.status} />
      </div>

      {/* Pickup & Dropoff Cards */}
      <NeuCard variant="raised" padding="md" className="space-y-4">
        <div className="neu-inset-sm rounded-[14px] p-3.5 space-y-1">
          <p className="text-xs font-bold uppercase text-[var(--qm-primary)]">1. Pickup Location</p>
          <p className="text-sm font-bold">{wh?.name ?? 'Dark Store'}</p>
          <p className="text-xs text-[var(--qm-text-muted)]">{wh?.address}</p>
        </div>

        <div className="neu-inset-sm rounded-[14px] p-3.5 space-y-1">
          <p className="text-xs font-bold uppercase text-[var(--qm-info)] flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" /> 2. Customer Dropoff
          </p>
          <p className="text-sm font-bold">{activeOrder.customerName}</p>
          <p className="text-xs text-[var(--qm-text-muted)]">
            {activeOrder.deliveryAddress.line1}, {activeOrder.deliveryAddress.city} -{' '}
            {activeOrder.deliveryAddress.pincode}
          </p>
          <p className="text-xs font-mono pt-1 flex items-center gap-1 text-[var(--qm-text)]">
            <Phone className="h-3.5 w-3.5 text-[var(--qm-primary)]" /> {activeOrder.customerPhone}
          </p>
        </div>

        <div className="flex items-center justify-between text-sm pt-1">
          <span className="text-[var(--qm-text-muted)]">
            {activeOrder.items.length} item(s) · Payment:
          </span>
          <NeuBadge tone={activeOrder.paymentMethod === 'COD' ? 'warning' : 'success'}>
            {activeOrder.paymentMethod === 'COD'
              ? `Collect Cash ${formatINR(activeOrder.totalAmount)}`
              : 'PREPAID'}
          </NeuBadge>
        </div>
      </NeuCard>

      {/* Step Actions */}
      <NeuCard variant="elevated" padding="lg" className="space-y-4">
        {activeOrder.status === 'ASSIGNED' && (
          <div className="space-y-3">
            <h3 className="text-base font-bold">Step 1: Confirm Dark Store Pickup</h3>
            <NeuButton
              variant="primary"
              size="lg"
              className="w-full"
              onClick={() => {
                const res = deliveryService.confirmPickup(activeOrder.id, partnerId);
                if (!res.ok) toast.error(res.error);
                else {
                  refresh();
                  toast.success('Pickup confirmed!');
                }
              }}
            >
              <PackageCheck className="h-5 w-5" /> Confirm Pickup from Dark Store
            </NeuButton>
          </div>
        )}

        {activeOrder.status === 'PICKED_UP' && (
          <div className="space-y-3">
            <h3 className="text-base font-bold">Step 2: Start Delivery Transit</h3>
            <NeuButton
              variant="primary"
              size="lg"
              className="w-full"
              onClick={() => {
                const res = deliveryService.markOutForDelivery(activeOrder.id, partnerId);
                if (!res.ok) toast.error(res.error);
                else {
                  refresh();
                  toast.success('Buyer notified: Out for Delivery!');
                }
              }}
            >
              <Navigation className="h-5 w-5" /> Mark Out for Delivery
            </NeuButton>
          </div>
        )}

        {activeOrder.status === 'OUT_FOR_DELIVERY' && (
          <form onSubmit={handleCompleteWithOtp} className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[var(--qm-primary)]" /> Step 3: Demo OTP Verification
              </h3>
              <NeuBadge tone="info">Demo OTP: {activeOrder.deliveryOtpDemo}</NeuBadge>
            </div>
            <p className="text-xs text-[var(--qm-text-muted)]">
              Simulated OTP confirmation (no SMS sent). Enter the 4-digit OTP shown on the Buyer&apos;s
              order screen: <strong className="font-mono">{activeOrder.deliveryOtpDemo}</strong>
            </p>
            <NeuInput
              label="Enter 4-Digit Delivery OTP"
              placeholder={activeOrder.deliveryOtpDemo}
              maxLength={4}
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              required
            />
            <NeuButton type="submit" variant="primary" size="lg" className="w-full">
              <CheckCircle2 className="h-5 w-5" /> Verify OTP &amp; Complete Delivery
            </NeuButton>
          </form>
        )}
      </NeuCard>
    </div>
  );
}
