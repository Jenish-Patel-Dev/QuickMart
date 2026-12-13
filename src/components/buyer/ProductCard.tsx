'use client';

import Link from 'next/link';
import { Heart, Minus, Plus, Star } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils/cn';
import { formatINR } from '@/lib/utils/format';
import { cartService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuButton, NeuCard } from '@/components/ui';
import type { Product } from '@/types';

export function ProductCard({ product }: { product: Product }) {
  const session = useQuickMartStore((s) => s.session);
  const cart = useQuickMartStore((s) => s.cart);
  const wishlistIds = useQuickMartStore((s) => s.wishlistIds);
  const refresh = useQuickMartStore((s) => s.refresh);

  const cartItem = cart.items.find((i) => i.productId === product.id);
  const qty = cartItem?.quantity ?? 0;
  const wishlisted = wishlistIds.includes(product.id);
  const outOfStock = product.stock <= 0;

  const handleAdd = () => {
    const res = cartService.addItem(product.id, 1);
    if (!res.ok) {
      toast.error(res.error ?? 'Could not add item');
      return;
    }
    refresh();
    toast.success(`${product.name} added to cart`);
  };

  const handleQty = (nextQty: number) => {
    const res = cartService.updateQuantity(product.id, nextQty);
    if (!res.ok) {
      toast.error(res.error ?? 'Could not update quantity');
      return;
    }
    refresh();
  };

  const handleWishlist = () => {
    cartService.toggleWishlist(product.id, session?.userId ?? 'guest');
    refresh();
    toast.success(wishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
  };

  return (
    <NeuCard
      variant="raised"
      padding="sm"
      className="flex flex-col justify-between h-full group hover:-translate-y-0.5 transition-transform duration-200"
    >
      <div>
        <div className="relative rounded-[16px] overflow-hidden neu-inset-sm mb-3">
          <Link href={`/products/${product.slug}`} className="block aspect-[4/3] overflow-hidden">
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </Link>

          {product.discountPercent > 0 && (
            <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-600 text-white shadow">
              {product.discountPercent}% OFF
            </span>
          )}

          <button
            type="button"
            onClick={handleWishlist}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className="absolute top-2.5 right-2.5 h-8 w-8 rounded-full neu-raised-sm flex items-center justify-center cursor-pointer transition-transform active:scale-90"
          >
            <Heart
              className={cn(
                'h-4 w-4',
                wishlisted ? 'fill-rose-500 text-rose-500' : 'text-[var(--qm-text-muted)]'
              )}
            />
          </button>

          {outOfStock && (
            <div className="absolute inset-0 bg-slate-950/45 flex items-center justify-center">
              <NeuBadge tone="danger">OUT OF STOCK</NeuBadge>
            </div>
          )}
        </div>

        <div className="space-y-1 px-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--qm-primary)] truncate">
              {product.brand}
            </span>
            <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-500 shrink-0">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <Link href={`/products/${product.slug}`} className="block">
            <h3 className="text-sm font-bold text-[var(--qm-text)] line-clamp-2 leading-snug hover:text-[var(--qm-primary)] transition-colors min-h-[2.4rem]">
              {product.name}
            </h3>
          </Link>

          <p className="text-xs text-[var(--qm-text-muted)]">{product.unit}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-[var(--qm-border-subtle)] px-0.5">
        <div className="leading-tight">
          <p className="text-base font-extrabold text-[var(--qm-text)]">
            {formatINR(product.sellingPrice)}
          </p>
          {product.mrp > product.sellingPrice && (
            <p className="text-[11px] line-through text-[var(--qm-text-muted)]">
              {formatINR(product.mrp)}
            </p>
          )}
        </div>

        {outOfStock ? (
          <NeuButton size="sm" disabled>
            Unavailable
          </NeuButton>
        ) : qty === 0 ? (
          <NeuButton size="sm" variant="secondary" onClick={handleAdd} className="px-4 font-bold">
            ADD
          </NeuButton>
        ) : (
          <div className="neu-btn-primary rounded-[12px] h-9 px-1.5 inline-flex items-center gap-2">
            <button
              type="button"
              aria-label={`Decrease quantity of ${product.name}`}
              onClick={() => handleQty(qty - 1)}
              className="h-6 w-6 rounded-[8px] flex items-center justify-center hover:bg-white/20 cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="text-xs font-extrabold min-w-[16px] text-center">{qty}</span>
            <button
              type="button"
              aria-label={`Increase quantity of ${product.name}`}
              onClick={() => handleQty(qty + 1)}
              className="h-6 w-6 rounded-[8px] flex items-center justify-center hover:bg-white/20 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </NeuCard>
  );
}
