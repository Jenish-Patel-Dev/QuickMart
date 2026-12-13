'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { cartService, couponService } from '@/services';
import { formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import {
  EmptyState,
  NeuBadge,
  NeuButton,
  NeuCard,
  NeuInput,
  NeuSkeleton,
} from '@/components/ui';

export default function CartPage() {
  const hydrated = useQuickMartStore((s) => s.hydrated);
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const [couponInput, setCouponInput] = useState('');

  void revision;

  if (!hydrated) {
    return <NeuSkeleton className="h-80 w-full rounded-[24px]" />;
  }

  const items = cartService.getDetailedItems();
  const validation = cartService.validateCart();
  const totals = cartService.calculateTotals(session?.userId);
  const activeCoupons = couponService.getAll().filter((c) => c.isActive);

  const handleApplyCoupon = (codeToApply?: string) => {
    const code = (codeToApply ?? couponInput).trim();
    if (!code) return;
    const res = cartService.applyCoupon(code, session?.userId);
    if (!res.ok) {
      toast.error(res.error ?? 'Coupon invalid');
      return;
    }
    setCouponInput(code.toUpperCase());
    refresh();
    toast.success(`Coupon ${code.toUpperCase()} applied!`);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-10">
        <EmptyState
          icon={<ShoppingBag className="h-7 w-7" />}
          title="Your shopping cart is empty"
          description="Browse fresh fruits, dairy, snacks & essentials to build your quick-commerce basket."
          action={
            <Link href="/products">
              <NeuButton variant="primary" size="lg">
                Browse Catalog
              </NeuButton>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--qm-text)]">
          Shopping Cart ({totals.itemCount} item{totals.itemCount === 1 ? '' : 's'})
        </h1>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Your cart persists automatically in browser localStorage.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-3.5">
          {items.map(({ product, quantity, lineTotal }) => (
            <NeuCard
              key={product.id}
              variant="raised-sm"
              padding="md"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="h-20 w-20 rounded-[14px] object-cover neu-inset-sm shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase text-[var(--qm-primary)]">
                    {product.brand}
                  </p>
                  <Link
                    href={`/products/${product.slug}`}
                    className="text-base font-bold text-[var(--qm-text)] hover:text-[var(--qm-primary)] line-clamp-1"
                  >
                    {product.name}
                  </Link>
                  <p className="text-xs text-[var(--qm-text-muted)]">
                    {product.unit} · {formatINR(product.sellingPrice)} each
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="neu-inset-sm rounded-[12px] inline-flex items-center gap-2.5 px-2 py-1.5">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${product.name}`}
                    onClick={() => {
                      cartService.updateQuantity(product.id, quantity - 1);
                      refresh();
                    }}
                    className="h-7 w-7 rounded-lg flex items-center justify-center hover:text-[var(--qm-primary)] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-sm font-extrabold min-w-[20px] text-center">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${product.name}`}
                    onClick={() => {
                      const res = cartService.updateQuantity(product.id, quantity + 1);
                      if (!res.ok) toast.error(res.error);
                      refresh();
                    }}
                    className="h-7 w-7 rounded-lg flex items-center justify-center hover:text-[var(--qm-primary)] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="text-right min-w-[72px]">
                  <p className="text-base font-extrabold text-[var(--qm-text)]">
                    {formatINR(lineTotal)}
                  </p>
                </div>

                <NeuButton
                  size="icon"
                  variant="ghost"
                  aria-label={`Remove ${product.name}`}
                  onClick={() => {
                    cartService.removeItem(product.id);
                    refresh();
                    toast.success('Item removed');
                  }}
                  className="text-[var(--qm-danger)]"
                >
                  <Trash2 className="h-4 w-4" />
                </NeuButton>
              </div>
            </NeuCard>
          ))}
        </div>

        <div className="lg:col-span-4 space-y-4">
          <NeuCard variant="raised" padding="md" className="space-y-4">
            <h2 className="text-base font-extrabold text-[var(--qm-text)] flex items-center gap-2">
              <Tag className="h-4 w-4 text-[var(--qm-primary)]" /> Apply Coupon
            </h2>

            <div className="flex gap-2">
              <NeuInput
                placeholder="Enter code (e.g. QUICK50)"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
              />
              <NeuButton variant="secondary" onClick={() => handleApplyCoupon()} className="h-11 shrink-0">
                Apply
              </NeuButton>
            </div>

            {totals.couponCode && (
              <div className="flex items-center justify-between neu-inset-sm rounded-[12px] px-3 py-2 text-xs">
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {totals.couponCode} applied (-{formatINR(totals.couponDiscount)})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    cartService.applyCoupon(undefined);
                    setCouponInput('');
                    refresh();
                  }}
                  className="text-[var(--qm-danger)] font-bold cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}

            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase text-[var(--qm-text-muted)]">
                Available Coupons
              </p>
              <div className="flex flex-wrap gap-1.5">
                {activeCoupons.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleApplyCoupon(c.code)}
                    className="cursor-pointer"
                  >
                    <NeuBadge tone="primary">{c.code}</NeuBadge>
                  </button>
                ))}
              </div>
            </div>
          </NeuCard>

          <NeuCard variant="elevated" padding="md" className="space-y-3">
            <h2 className="text-base font-extrabold text-[var(--qm-text)]">Bill Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[var(--qm-text-muted)]">
                <span>Item Total</span>
                <span>{formatINR(totals.subtotal)}</span>
              </div>
              {totals.productSavings > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span>MRP Savings</span>
                  <span>-{formatINR(totals.productSavings)}</span>
                </div>
              )}
              {totals.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span>Coupon ({totals.couponCode})</span>
                  <span>-{formatINR(totals.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[var(--qm-text-muted)]">
                <span>Delivery Fee</span>
                <span>{totals.deliveryFee === 0 ? 'FREE' : formatINR(totals.deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-[var(--qm-text-muted)]">
                <span>Handling Fee</span>
                <span>{formatINR(totals.handlingFee)}</span>
              </div>
              <div className="flex justify-between text-[var(--qm-text-muted)]">
                <span>Demo GST (5%)</span>
                <span>{formatINR(totals.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-[var(--qm-text)] pt-3 border-t border-[var(--qm-border-subtle)]">
                <span>To Pay</span>
                <span>{formatINR(totals.totalAmount)}</span>
              </div>
            </div>

            <Link href="/checkout" className="block pt-2">
              <NeuButton
                variant="primary"
                size="lg"
                disabled={!validation.valid}
                className="w-full"
              >
                Proceed to Checkout <ArrowRight className="h-4 w-4" />
              </NeuButton>
            </Link>
            {(validation.issues.length > 0 || validation.priceChangedNotices.length > 0) && (
              <div className="rounded-[12px] bg-amber-500/10 border border-amber-500/30 p-3 space-y-1 text-xs text-amber-700 dark:text-amber-300">
                {validation.issues.map((msg) => (
                  <p key={msg} className="font-semibold">{msg}</p>
                ))}
                {validation.priceChangedNotices.map((msg) => (
                  <p key={msg}>{msg}</p>
                ))}
              </div>
            )}
          </NeuCard>
        </div>
      </div>
    </div>
  );
}
