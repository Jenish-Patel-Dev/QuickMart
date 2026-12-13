'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { LoadingState } from '@/components/ui';

export default function WarehouseEntryPage() {
  const router = useRouter();
  const hydrated = useQuickMartStore((s) => s.hydrated);
  const session = useQuickMartStore((s) => s.session);

  useEffect(() => {
    if (!hydrated) return;
    if (session?.role === 'WAREHOUSE') {
      router.replace('/warehouse/dashboard');
    } else {
      router.replace('/warehouse/login');
    }
  }, [hydrated, session, router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <LoadingState message="Opening Warehouse Dark Store..." />
    </div>
  );
}
