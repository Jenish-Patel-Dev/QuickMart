'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { categoryService, productService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { ProductCard } from '@/components/buyer/ProductCard';
import { EmptyState, NeuButton, NeuSkeleton } from '@/components/ui';

function CategoryView({ slug }: { slug: string }) {
  const hydrated = useQuickMartStore((s) => s.hydrated);
  const revision = useQuickMartStore((s) => s.revision);
  void revision;

  if (!hydrated) {
    return <NeuSkeleton className="h-80 w-full rounded-[24px]" />;
  }

  const category = categoryService.getBySlug(slug);
  const products = category
    ? productService.queryBuyerCatalog({ categoryId: category.id, pageSize: 50 }).items
    : [];

  if (!category) {
    return (
      <EmptyState
        title="Category not found"
        description="This aisle does not exist or may have been deactivated."
        action={
          <Link href="/products">
            <NeuButton variant="primary">Browse All Products</NeuButton>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/products"
            className="text-xs font-bold text-[var(--qm-primary)] inline-flex items-center gap-1 hover:underline mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All Products
          </Link>
          <h1 className="text-2xl font-extrabold text-[var(--qm-text)]">{category.name}</h1>
          <p className="text-sm text-[var(--qm-text-muted)]">{category.description}</p>
        </div>
      </div>

      {products.length === 0 ? (
        <EmptyState
          title="No products in this aisle yet"
          description="Check back soon or browse other categories."
          action={
            <Link href="/products">
              <NeuButton variant="primary">Explore Catalog</NeuButton>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CategorySlugPage() {
  const params = useParams<{ slug: string }>();
  const slug = String(params?.slug ?? '');
  return (
    <Suspense fallback={<NeuSkeleton className="h-80 w-full rounded-[24px]" />}>
      <CategoryView slug={slug} />
    </Suspense>
  );
}
