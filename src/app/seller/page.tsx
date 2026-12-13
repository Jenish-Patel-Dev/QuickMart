'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { LoadingState } from '@/components/ui';

export default function SellerEntryPage() {
  const router = useRouter();
  const hydrated = useQuickMartStore((s) => s.hydrated);
  const session = useQuickMartStore((s) => s.session);

  useEffect(() => {
    if (!hydrated) return;
    if (session?.role === 'SELLER') {
      router.replace('/seller/dashboard');
    } else {
      router.replace('/seller/login');
    }
  }, [hydrated, session, router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <LoadingState message="Opening Seller Portal..." />
    </div>
  );
}
