'use client';

import Link from 'next/link';
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { cartService } from '@/services';
import { formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { EmptyState, NeuButton, NeuDrawer } from '@/components/ui';

export function CartDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  void revision;
  const items = cartService.getDetailedItems();
  const totals = cartService.calculateTotals(session?.userId);

  const handleQty = (productId: string, qty: number) => {
    const res = cartService.updateQuantity(productId, qty);
    if (!res.ok) {
      toast.error(res.error ?? 'Could not update cart');
      return;
    }
    refresh();
  };

  return (
    <NeuDrawer open={open} onClose={onClose} title={`My Cart (${totals.itemCount})`}>
      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="Your QuickMart cart is empty"
          description="Add fresh fruits, dairy, snacks, or daily essentials to get started."
          action={
            <Link href="/products" onClick={onClose}>
              <NeuButton variant="primary" size="sm">
                Start Shopping
              </NeuButton>
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col h-full justify-between gap-4">
          <div className="space-y-3">
            {items.map(({ product, quantity, lineTotal }) => (
              <div
                key={product.id}
                className="neu-raised-sm rounded-[16px] p-3 flex items-center gap-3"
              >
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="h-14 w-14 rounded-[12px] object-cover shrink-0 neu-inset-sm"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${product.slug}`}
                    onClick={onClose}
                    className="text-xs font-bold text-[var(--qm-text)] hover:text-[var(--qm-primary)] line-clamp-1"
                  >
                    {product.name}
                  </Link>
                  <p className="text-[11px] text-[var(--qm-text-muted)]">{product.unit}</p>
                  <p className="text-sm font-extrabold text-[var(--qm-text)] mt-0.5">
                    {formatINR(lineTotal)}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <div className="neu-inset-sm rounded-[10px] inline-flex items-center gap-1.5 px-1.5 py-1">
                    <button
                      type="button"
                      onClick={() => handleQty(product.id, quantity - 1)}
                      className="h-5 w-5 rounded flex items-center justify-center hover:text-[var(--qm-primary)] cursor-pointer"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="text-xs font-bold min-w-[14px] text-center">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => handleQty(product.id, quantity + 1)}
                      className="h-5 w-5 rounded flex items-center justify-center hover:text-[var(--qm-primary)] cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      cartService.removeItem(product.id);
                      refresh();
                    }}
                    className="text-[11px] text-[var(--qm-danger)] inline-flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="neu-inset rounded-[18px] p-4 space-y-2.5">
            <div className="flex justify-between text-xs text-[var(--qm-text-muted)]">
              <span>Items Subtotal</span>
              <span>{formatINR(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-xs text-[var(--qm-text-muted)]">
              <span>Delivery + Handling</span>
              <span>
                {totals.deliveryFee === 0
                  ? `FREE + ${formatINR(totals.handlingFee)}`
                  : formatINR(totals.deliveryFee + totals.handlingFee)}
              </span>
            </div>
            <div className="flex justify-between text-xs text-[var(--qm-text-muted)]">
              <span>Demo GST (5%)</span>
              <span>{formatINR(totals.taxAmount)}</span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-[var(--qm-text)] pt-2 border-t border-[var(--qm-border-subtle)]">
              <span>Total Payable</span>
              <span>{formatINR(totals.totalAmount)}</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <Link href="/cart" onClick={onClose}>
                <NeuButton variant="default" className="w-full" size="sm">
                  View Cart
                </NeuButton>
              </Link>
              <Link href="/checkout" onClick={onClose}>
                <NeuButton variant="primary" className="w-full" size="sm">
                  Checkout <ArrowRight className="h-3.5 w-3.5" />
                </NeuButton>
              </Link>
            </div>
          </div>
        </div>
      )}
    </NeuDrawer>
  );
}
