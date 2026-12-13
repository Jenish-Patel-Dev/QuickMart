'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
} from 'lucide-react';
import { toast } from 'sonner';
import { addressesStorage, generateId } from '@/lib/storage';
import { addressSchema } from '@/lib/validation/schemas';
import { authService, cartService, checkoutService, couponService } from '@/services';
import { formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import {
  EmptyState,
  NeuBadge,
  NeuButton,
  NeuCard,
  NeuInput,
  NeuModal,
  NeuSelect,
  NeuSkeleton,
} from '@/components/ui';
import type { Address, DemoPaymentMethod } from '@/types';

const DEMO_PAYMENT_OPTIONS: { id: DemoPaymentMethod; label: string; desc: string }[] = [
  { id: 'UPI_DEMO', label: 'UPI Demo (Instant)', desc: 'Simulated UPI collect — no real PIN or bank call' },
  { id: 'CARD_DEMO', label: 'Card Demo', desc: 'Simulated card authorization — do not enter real card numbers' },
  { id: 'NETBANKING_DEMO', label: 'Net Banking Demo', desc: 'Simulated bank portal confirmation' },
  { id: 'COD', label: 'Cash on Delivery', desc: 'Pay cash / QR to delivery partner on arrival' },
];

export default function CheckoutPage() {
  const router = useRouter();
  const hydrated = useQuickMartStore((s) => s.hydrated);
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<DemoPaymentMethod>('UPI_DEMO');
  const [couponInput, setCouponInput] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [placing, setPlacing] = useState(false);

  const [newAddr, setNewAddr] = useState({
    label: 'Home' as 'Home' | 'Work' | 'Other',
    recipientName: '',
    phone: '',
    line1: '',
    line2: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560034',
    isDefault: true,
  });

  const userId = session?.userId ?? 'usr_buyer_1';
  const addresses = addressesStorage.findByUserId(userId);

  useEffect(() => {
    if (!selectedAddressId && addresses.length > 0) {
      const def = addresses.find((a) => a.isDefault) ?? addresses[0];
      setSelectedAddressId(def.id);
    }
  }, [addresses, selectedAddressId]);

  void revision;

  if (!hydrated) {
    return <NeuSkeleton className="h-96 w-full rounded-[24px]" />;
  }

  const items = cartService.getDetailedItems();
  const totals = cartService.calculateTotals(session?.userId);
  const coupons = couponService.getAll().filter((c) => c.isActive);

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-10">
        <EmptyState
          icon={<ShoppingBag className="h-7 w-7" />}
          title="Nothing to check out"
          description="Your cart is empty. Add items before proceeding to checkout."
          action={
            <Link href="/products">
              <NeuButton variant="primary">Shop Groceries</NeuButton>
            </Link>
          }
        />
      </div>
    );
  }

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = addressSchema.safeParse(newAddr);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? 'Invalid address');
      return;
    }
    const now = new Date().toISOString();
    const created: Address = {
      ...parsed.data,
      id: generateId('addr'),
      userId,
      serviceable: true,
      createdAt: now,
      updatedAt: now,
    };
    addressesStorage.upsert(created);
    setSelectedAddressId(created.id);
    setAddModalOpen(false);
    refresh();
    toast.success('Delivery address saved');
  };

  const handlePlaceOrder = () => {
    let activeSession = session;
    if (!activeSession) {
      // Allow seamless demo buyer session or prompt login
      const auto = authService.login('buyer@quickmart.demo', 'demo123', 'BUYER');
      if (auto.ok && auto.session) {
        activeSession = auto.session;
        refresh();
        toast.info('Signed in with Demo Buyer (buyer@quickmart.demo) for checkout.');
      }
    }

    if (!activeSession) {
      toast.error('Please sign in as a buyer to place an order.');
      router.push('/login');
      return;
    }

    if (!selectedAddressId) {
      toast.error('Please select or add a delivery address.');
      return;
    }

    const selectedAddr = addresses.find((a) => a.id === selectedAddressId);
    setPlacing(true);
    const res = checkoutService.placeOrder({
      customerId: activeSession.userId,
      customerName: activeSession.name,
      customerPhone: selectedAddr?.phone,
      addressId: selectedAddressId,
      paymentMethod,
      couponCode: totals.couponCode,
    });
    setPlacing(false);

    if (!res.ok || !res.order) {
      toast.error(res.error ?? 'Failed to place order');
      return;
    }

    refresh();
    toast.success(`Order ${res.order.orderNumber} placed! Demo OTP: ${res.order.deliveryOtpDemo}`);
    router.push(`/orders/${res.order.id}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--qm-text)]">Checkout</h1>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Complete your simulated quick-commerce order in 3 steps.
          </p>
        </div>
        {!session && (
          <NeuBadge tone="warning">
            Guest checkout uses Demo Buyer or <Link href="/login" className="underline ml-1">Sign In</Link>
          </NeuBadge>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1: Address */}
          <NeuCard variant="raised" padding="md" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[var(--qm-text)] flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[var(--qm-primary)]" /> 1. Delivery Address
              </h2>
              <NeuButton size="sm" variant="secondary" onClick={() => setAddModalOpen(true)}>
                <Plus className="h-3.5 w-3.5" /> Add Address
              </NeuButton>
            </div>

            {addresses.length === 0 ? (
              <NeuCard variant="inset" padding="sm">
                <p className="text-xs text-[var(--qm-text-muted)]">
                  No saved addresses yet. Click &ldquo;Add Address&rdquo; to create one.
                </p>
              </NeuCard>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => {
                  const selected = selectedAddressId === addr.id;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`text-left p-4 rounded-[16px] transition-all cursor-pointer ${
                        selected
                          ? 'neu-inset-sm border border-[var(--qm-primary)]'
                          : 'neu-raised-sm'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <NeuBadge tone={selected ? 'primary' : 'neutral'}>{addr.label}</NeuBadge>
                        {selected && <CheckCircle2 className="h-4 w-4 text-[var(--qm-primary)]" />}
                      </div>
                      <p className="text-sm font-bold text-[var(--qm-text)]">{addr.recipientName}</p>
                      <p className="text-xs text-[var(--qm-text-muted)] mt-0.5">
                        {addr.line1}, {addr.city} - {addr.pincode}
                      </p>
                      <p className="text-[11px] text-[var(--qm-text-muted)] mt-1">{addr.phone}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </NeuCard>

          {/* Step 2: Coupon */}
          <NeuCard variant="raised" padding="md" className="space-y-4">
            <h2 className="text-base font-extrabold text-[var(--qm-text)] flex items-center gap-2">
              <Tag className="h-4 w-4 text-[var(--qm-primary)]" /> 2. Coupon &amp; Offers
            </h2>
            <div className="flex gap-2.5">
              <NeuInput
                placeholder="Enter promo code"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
              />
              <NeuButton
                variant="secondary"
                className="h-11 shrink-0"
                onClick={() => {
                  const res = cartService.applyCoupon(couponInput, session?.userId);
                  if (!res.ok) toast.error(res.error ?? 'Invalid coupon');
                  else {
                    refresh();
                    toast.success('Coupon applied!');
                  }
                }}
              >
                Apply
              </NeuButton>
            </div>
            <div className="flex flex-wrap gap-2">
              {coupons.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setCouponInput(c.code);
                    const res = cartService.applyCoupon(c.code, session?.userId);
                    if (!res.ok) toast.error(res.error);
                    else {
                      refresh();
                      toast.success(`${c.code} applied!`);
                    }
                  }}
                  className="neu-raised-sm rounded-[12px] px-3 py-1.5 text-xs text-left cursor-pointer hover:text-[var(--qm-primary)]"
                >
                  <span className="font-mono font-bold text-[var(--qm-primary)]">{c.code}</span>
                  <span className="text-[var(--qm-text-muted)] ml-1.5">{c.description}</span>
                </button>
              ))}
            </div>
          </NeuCard>

          {/* Step 3: Demo Payment */}
          <NeuCard variant="raised" padding="md" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-[var(--qm-text)] flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-[var(--qm-primary)]" /> 3. Payment Method (Demo Simulation)
              </h2>
              <NeuBadge tone="warning">DEMO ONLY</NeuBadge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DEMO_PAYMENT_OPTIONS.map((opt) => {
                const active = paymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`text-left p-4 rounded-[16px] cursor-pointer transition-all ${
                      active ? 'neu-inset-sm border border-[var(--qm-primary)]' : 'neu-raised-sm'
                    }`}
                  >
                    <p className="text-sm font-bold text-[var(--qm-text)]">{opt.label}</p>
                    <p className="text-xs text-[var(--qm-text-muted)] mt-1">{opt.desc}</p>
                  </button>
                );
              })}
            </div>

            <p className="text-[11px] text-[var(--qm-text-muted)] flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
              QuickMart never collects or stores real card numbers, CVVs, UPI PINs, or bank logins.
            </p>
          </NeuCard>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-4">
          <NeuCard variant="elevated" padding="md" className="space-y-4 sticky top-24">
            <h2 className="text-base font-extrabold text-[var(--qm-text)]">Order Summary</h2>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {items.map(({ product, quantity, lineTotal }) => (
                <div key={product.id} className="flex justify-between gap-2 text-xs">
                  <span className="text-[var(--qm-text)] truncate">
                    {quantity}× {product.name}
                  </span>
                  <span className="font-bold shrink-0">{formatINR(lineTotal)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-3 border-t border-[var(--qm-border-subtle)] text-sm">
              <div className="flex justify-between text-[var(--qm-text-muted)]">
                <span>Subtotal</span>
                <span>{formatINR(totals.subtotal)}</span>
              </div>
              {totals.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span>Coupon ({totals.couponCode})</span>
                  <span>-{formatINR(totals.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[var(--qm-text-muted)]">
                <span>Delivery &amp; Handling</span>
                <span>{formatINR(totals.deliveryFee + totals.handlingFee)}</span>
              </div>
              <div className="flex justify-between text-[var(--qm-text-muted)]">
                <span>Demo GST (5%)</span>
                <span>{formatINR(totals.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-[var(--qm-text)] pt-2 border-t border-[var(--qm-border-subtle)]">
                <span>Payable</span>
                <span>{formatINR(totals.totalAmount)}</span>
              </div>
            </div>

            <NeuButton
              variant="primary"
              size="lg"
              loading={placing}
              onClick={handlePlaceOrder}
              className="w-full"
            >
              Confirm &amp; Place Demo Order
            </NeuButton>
          </NeuCard>
        </div>
      </div>

      <NeuModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Delivery Address"
      >
        <form onSubmit={handleSaveNewAddress} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <NeuSelect
              label="Label"
              value={newAddr.label}
              onChange={(e) =>
                setNewAddr({ ...newAddr, label: e.target.value as 'Home' | 'Work' | 'Other' })
              }
            >
              <option value="Home">Home</option>
              <option value="Work">Work</option>
              <option value="Other">Other</option>
            </NeuSelect>
            <NeuInput
              label="Pincode"
              value={newAddr.pincode}
              onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
              maxLength={6}
            />
          </div>
          <NeuInput
            label="Recipient Name"
            value={newAddr.recipientName}
            onChange={(e) => setNewAddr({ ...newAddr, recipientName: e.target.value })}
          />
          <NeuInput
            label="Phone"
            value={newAddr.phone}
            onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
          />
          <NeuInput
            label="Flat / House / Street"
            value={newAddr.line1}
            onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <NeuInput
              label="City"
              value={newAddr.city}
              onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
            />
            <NeuInput
              label="State"
              value={newAddr.state}
              onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
            />
          </div>
          <NeuButton type="submit" variant="primary" className="w-full">
            Save Address
          </NeuButton>
        </form>
      </NeuModal>
    </div>
  );
}
