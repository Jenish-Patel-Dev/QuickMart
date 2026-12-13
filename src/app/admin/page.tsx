'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { LoadingState } from '@/components/ui';

export default function AdminEntryPage() {
  const router = useRouter();
  const hydrated = useQuickMartStore((s) => s.hydrated);
  const session = useQuickMartStore((s) => s.session);

  useEffect(() => {
    if (!hydrated) return;
    if (session?.role === 'ADMIN') {
      router.replace('/admin/dashboard');
    } else {
      router.replace('/admin/login');
    }
  }, [hydrated, session, router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <LoadingState message="Opening Admin Panel..." />
    </div>
  );
}
