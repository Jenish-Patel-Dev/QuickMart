import Link from 'next/link';
import { SearchX, Home } from 'lucide-react';
import { QuickMartLogo } from '@/components/shared/Logo';
import { NeuButton, NeuCard } from '@/components/ui';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[var(--qm-bg)]">
      <div className="mb-8">
        <QuickMartLogo href="/" />
      </div>
      <NeuCard variant="elevated" padding="lg" className="max-w-md w-full text-center space-y-5">
        <div className="neu-inset mx-auto h-16 w-16 rounded-[20px] flex items-center justify-center text-[var(--qm-primary)]">
          <SearchX className="h-8 w-8" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--qm-primary)]">
            404 · Page Not Found
          </p>
          <h1 className="text-2xl font-extrabold text-[var(--qm-text)] mt-1">
            We couldn&apos;t find that aisle
          </h1>
          <p className="text-sm text-[var(--qm-text-muted)] mt-2">
            The route you requested does not exist or may have moved.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link href="/">
            <NeuButton variant="primary">
              <Home className="h-4 w-4" /> Go to Storefront
            </NeuButton>
          </Link>
          <Link href="/products">
            <NeuButton variant="default">Browse Products</NeuButton>
          </Link>
        </div>
      </NeuCard>
    </div>
  );
}
