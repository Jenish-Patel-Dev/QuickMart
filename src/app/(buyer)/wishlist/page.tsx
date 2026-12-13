'use client';

import Link from 'next/link';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { cartService, productService } from '@/services';
import { formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { EmptyState, NeuButton, NeuCard, NeuSkeleton } from '@/components/ui';

export default function WishlistPage() {
  const hydrated = useQuickMartStore((s) => s.hydrated);
  const session = useQuickMartStore((s) => s.session);
  const wishlistIds = useQuickMartStore((s) => s.wishlistIds);
  const refresh = useQuickMartStore((s) => s.refresh);

  if (!hydrated) {
    return <NeuSkeleton className="h-72 w-full rounded-[24px]" />;
  }

  const products = wishlistIds
    .map((id) => productService.getById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--qm-text)]">
          Saved Wishlist ({products.length})
        </h1>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Keep your favorite groceries ready to move to cart anytime.
        </p>
      </div>

      {products.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-7 w-7" />}
          title="Your wishlist is empty"
          description="Tap the heart icon on any product card to save it here."
          action={
            <Link href="/products">
              <NeuButton variant="primary">Explore Products</NeuButton>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {products.map((p) => (
            <NeuCard key={p.id} variant="raised-sm" padding="sm" className="space-y-3">
              <Link href={`/products/${p.slug}`} className="block aspect-[4/3] rounded-[14px] overflow-hidden neu-inset-sm">
                <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
              </Link>
              <div>
                <p className="text-[11px] font-bold uppercase text-[var(--qm-primary)]">{p.brand}</p>
                <h3 className="text-sm font-bold text-[var(--qm-text)] line-clamp-1">{p.name}</h3>
                <p className="text-sm font-extrabold text-[var(--qm-text)] mt-1">
                  {formatINR(p.sellingPrice)}
                </p>
              </div>
              <div className="flex gap-2">
                <NeuButton
                  variant="primary"
                  size="sm"
                  className="flex-1"
                  disabled={p.stock <= 0}
                  onClick={() => {
                    const res = cartService.addItem(p.id, 1);
                    if (!res.ok) toast.error(res.error);
                    else {
                      cartService.toggleWishlist(p.id, session?.userId ?? 'guest');
                      refresh();
                      toast.success(`Moved ${p.name} to cart`);
                    }
                  }}
                >
                  <ShoppingCart className="h-3.5 w-3.5" /> Move to Cart
                </NeuButton>
                <NeuButton
                  size="icon"
                  variant="ghost"
                  aria-label="Remove from wishlist"
                  onClick={() => {
                    cartService.toggleWishlist(p.id, session?.userId ?? 'guest');
                    refresh();
                  }}
                >
                  <Trash2 className="h-4 w-4 text-[var(--qm-danger)]" />
                </NeuButton>
              </div>
            </NeuCard>
          ))}
        </div>
      )}
    </div>
  );
}
