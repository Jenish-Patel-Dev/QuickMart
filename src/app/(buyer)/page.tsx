'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Clock,
  Flame,
  Leaf,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
  Truck,
} from 'lucide-react';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { categoryService, productService, sellerService } from '@/services';
import { ProductCard } from '@/components/buyer/ProductCard';
import { NeuBadge, NeuButton, NeuCard, NeuSkeleton } from '@/components/ui';

export default function BuyerHomePage() {
  const hydrated = useQuickMartStore((s) => s.hydrated);
  const revision = useQuickMartStore((s) => s.revision);
  const selectedLocation = useQuickMartStore((s) => s.selectedLocation);

  void revision;

  if (!hydrated) {
    return (
      <div className="space-y-8">
        <NeuSkeleton className="h-64 w-full rounded-[24px]" />
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <NeuSkeleton key={i} className="h-32 rounded-[20px]" />
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <NeuSkeleton key={i} className="h-72 rounded-[20px]" />
          ))}
        </div>
      </div>
    );
  }

  const categories = categoryService.getAll(true);
  const catalog = productService.getBuyerCatalog();
  const sellers = sellerService
    .getAll()
    .filter((s) => s.approvalStatus === 'APPROVED' && s.storeActive);

  const deals = catalog.filter((p) => p.isDeal).slice(0, 4);
  const trending = catalog.filter((p) => p.isTrending).slice(0, 4);
  const fruitsVeggies = catalog.filter((p) => p.categoryId === 'cat_fruits').slice(0, 4);
  const essentials = catalog
    .filter((p) => ['cat_dairy', 'cat_staples', 'cat_bakery'].includes(p.categoryId))
    .slice(0, 4);
  const popular = catalog.slice(0, 8);

  return (
    <div className="space-y-12">
      {/* Hero Banner */}
      <section>
        <NeuCard variant="elevated" padding="lg" className="relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 neu-inset-sm rounded-full px-3.5 py-1.5 text-xs font-bold text-[var(--qm-primary)]">
                <Clock className="h-3.5 w-3.5" />
                <span>
                  Estimated delivery in {selectedLocation?.etaMinutes ?? 12} mins to{' '}
                  {selectedLocation?.area ?? 'Koramangala'} (Demo)
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[var(--qm-text)] leading-[1.12]">
                Fresh groceries &amp; daily essentials,{' '}
                <span className="text-[var(--qm-primary)]">crafted for speed.</span>
              </h1>

              <p className="text-sm sm:text-base text-[var(--qm-text-muted)] max-w-xl leading-relaxed">
                Shop curated produce, A2 dairy, pantry staples, and artisan bakery items from
                verified neighborhood sellers and QuickMart dark stores.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/products">
                  <NeuButton variant="primary" size="lg">
                    Shop Catalog <ArrowRight className="h-4 w-4" />
                  </NeuButton>
                </Link>
                <Link href="/categories/fruits-vegetables">
                  <NeuButton variant="default" size="lg">
                    <Leaf className="h-4 w-4 text-[var(--qm-primary)]" /> Farm Fresh Produce
                  </NeuButton>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
              <NeuCard variant="inset" padding="sm" className="space-y-1.5">
                <span className="text-xs font-bold text-[var(--qm-primary)] uppercase">Coupon</span>
                <p className="text-lg font-extrabold font-mono text-[var(--qm-text)]">QUICK50</p>
                <p className="text-xs text-[var(--qm-text-muted)]">Flat ₹50 off orders ₹299+</p>
              </NeuCard>
              <NeuCard variant="inset" padding="sm" className="space-y-1.5">
                <span className="text-xs font-bold text-[var(--qm-primary)] uppercase">Free Delivery</span>
                <p className="text-lg font-extrabold text-[var(--qm-text)]">₹299+</p>
                <p className="text-xs text-[var(--qm-text-muted)]">Zero delivery fee above ₹299</p>
              </NeuCard>
              <NeuCard variant="inset" padding="sm" className="space-y-1.5">
                <span className="text-xs font-bold text-[var(--qm-info)] uppercase">Catalog</span>
                <p className="text-lg font-extrabold text-[var(--qm-text)]">{catalog.length}+ SKUs</p>
                <p className="text-xs text-[var(--qm-text-muted)]">Across {categories.length} aisles</p>
              </NeuCard>
              <NeuCard variant="inset" padding="sm" className="space-y-1.5">
                <span className="text-xs font-bold text-amber-500 uppercase">Sellers</span>
                <p className="text-lg font-extrabold text-[var(--qm-text)]">{sellers.length} Verified</p>
                <p className="text-xs text-[var(--qm-text-muted)]">Multi-vendor marketplace</p>
              </NeuCard>
            </div>
          </div>
        </NeuCard>
      </section>

      {/* Featured Categories */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-[var(--qm-text)]">Shop by Category</h2>
            <p className="text-xs text-[var(--qm-text-muted)]">Explore all {categories.length} quick-commerce aisles</p>
          </div>
          <Link href="/products" className="text-xs font-bold text-[var(--qm-primary)] hover:underline inline-flex items-center gap-1">
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          {categories.map((cat) => (
            <Link key={cat.id} href={`/categories/${cat.slug}`}>
              <NeuCard variant="raised-sm" padding="sm" interactive className="text-center h-full flex flex-col items-center justify-between gap-2.5">
                <div className="w-full aspect-[4/3] rounded-[14px] overflow-hidden neu-inset-sm">
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                </div>
                <p className="text-xs font-bold text-[var(--qm-text)] line-clamp-2 leading-snug">
                  {cat.name}
                </p>
              </NeuCard>
            </Link>
          ))}
        </div>
      </section>

      {/* Best Deals */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="neu-inset-sm h-9 w-9 rounded-[12px] flex items-center justify-center text-rose-500">
              <Tag className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[var(--qm-text)]">Best Deals Today</h2>
              <p className="text-xs text-[var(--qm-text-muted)]">Top price drops on everyday favorites</p>
            </div>
          </div>
          <Link href="/products?sort=discount" className="text-xs font-bold text-[var(--qm-primary)] hover:underline">
            All Deals →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {deals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Trending Now */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="neu-inset-sm h-9 w-9 rounded-[12px] flex items-center justify-center text-amber-500">
              <Flame className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[var(--qm-text)]">Trending Products</h2>
              <p className="text-xs text-[var(--qm-text-muted)]">Most reordered items in your neighborhood</p>
            </div>
          </div>
          <Link href="/products?sort=rating" className="text-xs font-bold text-[var(--qm-primary)] hover:underline">
            Explore →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {trending.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Promotional Split Banner */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <NeuCard variant="raised" padding="lg" className="flex items-center justify-between gap-4">
          <div className="space-y-2">
            <NeuBadge tone="primary">FRESH15</NeuBadge>
            <h3 className="text-lg font-extrabold text-[var(--qm-text)]">15% Off Pantry &amp; Snacks</h3>
            <p className="text-xs text-[var(--qm-text-muted)]">
              Save up to ₹120 on orders ₹499+ using code <span className="font-mono font-bold">FRESH15</span>.
            </p>
            <Link href="/products">
              <NeuButton size="sm" variant="secondary" className="mt-1">Order Now</NeuButton>
            </Link>
          </div>
          <Sparkles className="h-14 w-14 text-[var(--qm-primary)] shrink-0 opacity-80" />
        </NeuCard>

        <NeuCard variant="raised" padding="lg" className="flex items-center justify-between gap-4">
          <div className="space-y-2">
            <NeuBadge tone="info">SELL ON QUICKMART</NeuBadge>
            <h3 className="text-lg font-extrabold text-[var(--qm-text)]">Grow Your Neighborhood Store</h3>
            <p className="text-xs text-[var(--qm-text-muted)]">
              List products, manage inventory &amp; accept orders in real-time via the Seller Portal.
            </p>
            <Link href="/seller/register">
              <NeuButton size="sm" variant="default" className="mt-1">Become a Seller</NeuButton>
            </Link>
          </div>
          <Store className="h-14 w-14 text-[var(--qm-info)] shrink-0 opacity-80" />
        </NeuCard>
      </section>

      {/* Fresh Fruits & Vegetables */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-[var(--qm-text)]">Fresh Fruits &amp; Vegetables</h2>
            <p className="text-xs text-[var(--qm-text-muted)]">Hand-picked daily produce</p>
          </div>
          <Link href="/categories/fruits-vegetables" className="text-xs font-bold text-[var(--qm-primary)] hover:underline">
            View Aisle →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {fruitsVeggies.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Daily Essentials */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-[var(--qm-text)]">Daily Essentials &amp; Breakfast</h2>
            <p className="text-xs text-[var(--qm-text-muted)]">Milk, paneer, sourdough, grains &amp; oil</p>
          </div>
          <Link href="/products" className="text-xs font-bold text-[var(--qm-primary)] hover:underline">
            Browse All →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {essentials.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Top Sellers */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-extrabold text-[var(--qm-text)]">Verified Top Sellers</h2>
          <p className="text-xs text-[var(--qm-text-muted)]">Approved merchants fulfilling orders across QuickMart</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sellers.map((s) => (
            <NeuCard key={s.id} variant="raised-sm" padding="md" className="flex items-center gap-4">
              <div className="neu-inset-sm h-12 w-12 rounded-[16px] flex items-center justify-center text-[var(--qm-primary)] shrink-0">
                <Store className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[var(--qm-text)] truncate">{s.storeName}</h3>
                <p className="text-xs text-[var(--qm-text-muted)] truncate">{s.businessType}</p>
                <div className="flex items-center gap-2 mt-1">
                  <NeuBadge tone="primary">★ {s.rating.toFixed(1)}</NeuBadge>
                  <span className="text-[11px] text-[var(--qm-text-muted)]">{s.city}</span>
                </div>
              </div>
            </NeuCard>
          ))}
        </div>
      </section>

      {/* Popular & Frequently Bought */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-[var(--qm-text)]">Popular &amp; Recommended</h2>
            <p className="text-xs text-[var(--qm-text-muted)]">Customer favorites across all categories</p>
          </div>
          <Link href="/products" className="text-xs font-bold text-[var(--qm-primary)] hover:underline">
            Full Catalog →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {popular.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Trust Bar */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: <Truck className="h-5 w-5" />, title: 'Rapid Dark Store Dispatch', desc: 'Simulated hyperlocal picking & packing in minutes.' },
          { icon: <ShieldCheck className="h-5 w-5" />, title: 'Quality Verified Sellers', desc: 'Admin-approved merchants & inspected inventory batches.' },
          { icon: <Leaf className="h-5 w-5" />, title: 'Zero-Database Local Demo', desc: 'Instant persistence across browser refreshes & all 6 portals.' },
        ].map((item) => (
          <NeuCard key={item.title} variant="inset" padding="md" className="flex items-start gap-3.5">
            <div className="neu-raised-sm h-10 w-10 rounded-[12px] flex items-center justify-center text-[var(--qm-primary)] shrink-0">
              {item.icon}
            </div>
            <div>
              <h4 className="text-sm font-bold text-[var(--qm-text)]">{item.title}</h4>
              <p className="text-xs text-[var(--qm-text-muted)] mt-0.5">{item.desc}</p>
            </div>
          </NeuCard>
        ))}
      </section>
    </div>
  );
}
