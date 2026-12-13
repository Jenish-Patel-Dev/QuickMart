'use client';

import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Filter, RotateCcw, Search } from 'lucide-react';
import { categoryService, productService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { ProductCard } from '@/components/buyer/ProductCard';
import {
  EmptyState,
  NeuButton,
  NeuCard,
  NeuInput,
  NeuSelect,
  NeuSkeleton,
} from '@/components/ui';

function CatalogContent({ fixedCategorySlug }: { fixedCategorySlug?: string }) {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') ?? '';
  const initialSort = (searchParams.get('sort') as 'relevance' | 'price_asc' | 'price_desc' | 'rating' | 'discount') ?? 'relevance';

  const hydrated = useQuickMartStore((s) => s.hydrated);
  const revision = useQuickMartStore((s) => s.revision);
  void revision;

  const [search, setSearch] = useState(initialQ);
  const [categorySlug, setCategorySlug] = useState(fixedCategorySlug ?? '');
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(1000);
  const [minRating, setMinRating] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState(initialSort);
  const [page, setPage] = useState(1);

  const categories = categoryService.getAll(true);
  const allCatalog = productService.getBuyerCatalog();
  const allBrands = useMemo(
    () => Array.from(new Set(allCatalog.map((p) => p.brand))).sort(),
    [allCatalog]
  );

  if (!hydrated) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <NeuSkeleton key={i} className="h-72 rounded-[20px]" />
        ))}
      </div>
    );
  }

  const activeCategory = categorySlug
    ? categories.find((c) => c.slug === categorySlug)
    : undefined;

  const result = productService.queryBuyerCatalog({
    search,
    categorySlug: fixedCategorySlug ?? categorySlug,
    brands: selectedBrands,
    maxPrice,
    minRating,
    inStockOnly,
    sortBy,
    page,
    pageSize: 12,
  });

  const clearFilters = () => {
    setSearch('');
    if (!fixedCategorySlug) setCategorySlug('');
    setSelectedBrands([]);
    setMaxPrice(1000);
    setMinRating(0);
    setInStockOnly(false);
    setSortBy('relevance');
    setPage(1);
  };

  const toggleBrand = (brand: string) => {
    setPage(1);
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--qm-text)]">
            {activeCategory ? activeCategory.name : 'All Products'}
          </h1>
          <p className="text-sm text-[var(--qm-text-muted)]">
            {activeCategory
              ? activeCategory.description
              : `Showing ${result.total} verified product(s) ready for quick dispatch`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-48">
            <NeuSelect
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as typeof sortBy);
                setPage(1);
              }}
            >
              <option value="relevance">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="discount">Highest Discount</option>
            </NeuSelect>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Filter Sidebar */}
        <aside className="lg:col-span-3">
          <NeuCard variant="raised" padding="md" className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[var(--qm-text)] flex items-center gap-2">
                <Filter className="h-4 w-4 text-[var(--qm-primary)]" /> Filters
              </h2>
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-bold text-[var(--qm-primary)] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>

            <NeuInput
              label="Keyword"
              placeholder="Search name, brand..."
              leftIcon={<Search className="h-4 w-4" />}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />

            {!fixedCategorySlug && (
              <NeuSelect
                label="Category"
                value={categorySlug}
                onChange={(e) => {
                  setCategorySlug(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </NeuSelect>
            )}

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-[var(--qm-text-muted)] uppercase">
                <span>Max Price</span>
                <span className="text-[var(--qm-primary)]">₹{maxPrice}</span>
              </div>
              <input
                type="range"
                min={50}
                max={1000}
                step={25}
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(Number(e.target.value));
                  setPage(1);
                }}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            <NeuSelect
              label="Minimum Rating"
              value={String(minRating)}
              onChange={(e) => {
                setMinRating(Number(e.target.value));
                setPage(1);
              }}
            >
              <option value="0">Any Rating</option>
              <option value="4.5">4.5 ★ &amp; above</option>
              <option value="4.7">4.7 ★ &amp; above</option>
              <option value="4.8">4.8 ★ &amp; above</option>
            </NeuSelect>

            <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--qm-text)] cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => {
                  setInStockOnly(e.target.checked);
                  setPage(1);
                }}
                className="h-4 w-4 accent-emerald-600 rounded cursor-pointer"
              />
              In Stock Only
            </label>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide text-[var(--qm-text-muted)]">
                Brands
              </p>
              <div className="flex flex-wrap gap-1.5">
                {allBrands.map((brand) => {
                  const active = selectedBrands.includes(brand);
                  return (
                    <button
                      key={brand}
                      type="button"
                      onClick={() => toggleBrand(brand)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-all ${
                        active
                          ? 'neu-btn-primary'
                          : 'neu-inset-sm text-[var(--qm-text-muted)] hover:text-[var(--qm-text)]'
                      }`}
                    >
                      {brand}
                    </button>
                  );
                })}
              </div>
            </div>
          </NeuCard>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9 space-y-6">
          {result.items.length === 0 ? (
            <EmptyState
              title="No matching products"
              description="Try clearing your search or expanding the price/brand filters."
              action={
                <NeuButton variant="primary" onClick={clearFilters}>
                  Clear All Filters
                </NeuButton>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {result.items.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {result.totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-2">
                  <NeuButton
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </NeuButton>
                  <span className="text-xs font-bold text-[var(--qm-text)]">
                    Page {result.page} of {result.totalPages}
                  </span>
                  <NeuButton
                    size="sm"
                    disabled={page >= result.totalPages}
                    onClick={() => setPage((p) => Math.min(result.totalPages, p + 1))}
                  >
                    Next
                  </NeuButton>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsCatalogPage() {
  return (
    <Suspense fallback={<NeuSkeleton className="h-96 w-full rounded-[24px]" />}>
      <CatalogContent />
    </Suspense>
  );
}
