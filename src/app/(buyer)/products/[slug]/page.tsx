'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Heart,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  Store,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils/cn';
import { formatDateShort, formatINR } from '@/lib/utils/format';
import { cartService, categoryService, productService, sellerService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { ProductCard } from '@/components/buyer/ProductCard';
import {
  EmptyState,
  NeuBadge,
  NeuButton,
  NeuCard,
  NeuInput,
  NeuSkeleton,
  NeuTextarea,
} from '@/components/ui';

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = String(params?.slug ?? '');
  const hydrated = useQuickMartStore((s) => s.hydrated);
  const session = useQuickMartStore((s) => s.session);
  const cart = useQuickMartStore((s) => s.cart);
  const wishlistIds = useQuickMartStore((s) => s.wishlistIds);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  void revision;

  if (!hydrated) {
    return <NeuSkeleton className="h-96 w-full rounded-[24px]" />;
  }

  const product = productService.getBySlug(slug);
  if (!product) {
    return (
      <EmptyState
        title="Product not found"
        description="The item you are looking for is unavailable or removed."
        action={
          <Link href="/products">
            <NeuButton variant="primary">Back to Catalog</NeuButton>
          </Link>
        }
      />
    );
  }

  const category = categoryService.getAll().find((c) => c.id === product.categoryId);
  const seller = sellerService.getById(product.sellerId);
  const reviews = productService.getReviews(product.id);
  const related = productService
    .getBuyerCatalog()
    .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
    .slice(0, 4);

  const cartItem = cart.items.find((i) => i.productId === product.id);
  const qty = cartItem?.quantity ?? 0;
  const wishlisted = wishlistIds.includes(product.id);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewComment.trim()) {
      toast.error('Please enter a review title and comment');
      return;
    }
    productService.addReview({
      productId: product.id,
      userId: session?.userId ?? 'guest',
      userName: session?.name ?? 'QuickMart Shopper',
      rating: reviewRating,
      title: reviewTitle.trim(),
      comment: reviewComment.trim(),
    });
    setReviewTitle('');
    setReviewComment('');
    refresh();
    toast.success('Review published!');
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-2 text-xs font-semibold text-[var(--qm-text-muted)]">
        <Link href="/products" className="hover:text-[var(--qm-primary)] inline-flex items-center gap-1">
          <ArrowLeft className="h-3.5 w-3.5" /> Products
        </Link>
        {category && (
          <>
            <span>/</span>
            <Link href={`/categories/${category.slug}`} className="hover:text-[var(--qm-primary)]">
              {category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[var(--qm-text)] truncate">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Image Showcase */}
        <div className="lg:col-span-5">
          <NeuCard variant="raised" padding="md" className="overflow-hidden">
            <div className="neu-inset-sm rounded-[18px] overflow-hidden aspect-[4/3]">
              <img
                src={product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </NeuCard>
        </div>

        {/* Details */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <NeuBadge tone="primary">{product.brand}</NeuBadge>
            {product.discountPercent > 0 && (
              <NeuBadge tone="success">{product.discountPercent}% OFF</NeuBadge>
            )}
            <NeuBadge tone={product.stock > 0 ? 'info' : 'danger'}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </NeuBadge>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--qm-text)]">
              {product.name}
            </h1>
            <p className="text-sm text-[var(--qm-text-muted)] mt-1">
              Pack size: <strong className="text-[var(--qm-text)]">{product.unit}</strong> · SKU:{' '}
              <span className="font-mono">{product.sku}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="neu-inset-sm rounded-full px-3 py-1 inline-flex items-center gap-1 text-xs font-bold text-amber-500">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {product.rating.toFixed(1)}
            </span>
            <span className="text-xs text-[var(--qm-text-muted)]">
              {product.reviewCount} verified rating(s)
            </span>
          </div>

          <NeuCard variant="inset" padding="md" className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-[var(--qm-text)]">
                  {formatINR(product.sellingPrice)}
                </span>
                {product.mrp > product.sellingPrice && (
                  <span className="text-base line-through text-[var(--qm-text-muted)]">
                    MRP {formatINR(product.mrp)}
                  </span>
                )}
              </div>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                Inclusive of demo GST breakdown at checkout
              </p>
            </div>

            <div className="flex items-center gap-3">
              {product.stock <= 0 ? (
                <NeuButton disabled size="lg">
                  Out of Stock
                </NeuButton>
              ) : qty === 0 ? (
                <NeuButton
                  variant="primary"
                  size="lg"
                  onClick={() => {
                    const res = cartService.addItem(product.id, 1);
                    if (!res.ok) toast.error(res.error);
                    else {
                      refresh();
                      toast.success(`${product.name} added to cart`);
                    }
                  }}
                >
                  <ShoppingCart className="h-4 w-4" /> Add to Cart
                </NeuButton>
              ) : (
                <div className="neu-btn-primary rounded-[14px] h-12 px-3 inline-flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      cartService.updateQuantity(product.id, qty - 1);
                      refresh();
                    }}
                    className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-white/20 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="text-base font-extrabold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const res = cartService.updateQuantity(product.id, qty + 1);
                      if (!res.ok) toast.error(res.error);
                      refresh();
                    }}
                    className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-white/20 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              )}

              <NeuButton
                size="icon"
                className="h-12 w-12"
                aria-label="Toggle wishlist"
                onClick={() => {
                  cartService.toggleWishlist(product.id, session?.userId ?? 'guest');
                  refresh();
                  toast.success(wishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
                }}
              >
                <Heart
                  className={cn(
                    'h-5 w-5',
                    wishlisted ? 'fill-rose-500 text-rose-500' : 'text-[var(--qm-text-muted)]'
                  )}
                />
              </NeuButton>
            </div>
          </NeuCard>

          <p className="text-sm text-[var(--qm-text-muted)] leading-relaxed">
            {product.description}
          </p>

          {seller && (
            <NeuCard variant="raised-sm" padding="sm" className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="neu-inset-sm h-10 w-10 rounded-[12px] flex items-center justify-center text-[var(--qm-primary)]">
                  <Store className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[var(--qm-text)]">
                    Sold by {seller.storeName}
                  </p>
                  <p className="text-[11px] text-[var(--qm-text-muted)]">
                    {seller.city} · ★ {seller.rating.toFixed(1)} Verified Seller
                  </p>
                </div>
              </div>
              <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
            </NeuCard>
          )}
        </div>
      </div>

      {/* Reviews */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-xl font-extrabold text-[var(--qm-text)]">
            Customer Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <NeuCard variant="inset" padding="md">
              <p className="text-sm text-[var(--qm-text-muted)]">
                No reviews yet. Be the first to share your experience!
              </p>
            </NeuCard>
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => (
                <NeuCard key={r.id} variant="raised-sm" padding="md" className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-[var(--qm-text)]">{r.title}</p>
                    <NeuBadge tone="warning">★ {r.rating}</NeuBadge>
                  </div>
                  <p className="text-xs text-[var(--qm-text-muted)]">{r.comment}</p>
                  <p className="text-[11px] text-[var(--qm-text-muted)] pt-1">
                    {r.userName} · {formatDateShort(r.createdAt)}
                  </p>
                </NeuCard>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <NeuCard variant="raised" padding="md">
            <h3 className="text-base font-bold text-[var(--qm-text)] mb-4">Write a Review</h3>
            <form onSubmit={handleReviewSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--qm-text-muted)] mb-1.5">
                  Rating
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className={`h-9 w-9 rounded-[10px] font-bold text-xs cursor-pointer ${
                        reviewRating >= star
                          ? 'neu-btn-primary'
                          : 'neu-inset-sm text-[var(--qm-text-muted)]'
                      }`}
                    >
                      {star}★
                    </button>
                  ))}
                </div>
              </div>
              <NeuInput
                label="Headline"
                placeholder="Fresh quality and quick delivery"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
              />
              <NeuTextarea
                label="Your Review"
                placeholder="Share what you liked about this product..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
              />
              <NeuButton type="submit" variant="primary" className="w-full">
                Submit Review
              </NeuButton>
            </form>
          </NeuCard>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-[var(--qm-text)]">Related Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
