'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { LoadingState } from '@/components/ui';

export default function SupportEntryPage() {
  const router = useRouter();
  const hydrated = useQuickMartStore((s) => s.hydrated);
  const session = useQuickMartStore((s) => s.session);

  useEffect(() => {
    if (!hydrated) return;
    if (session?.role === 'SUPPORT') {
      router.replace('/support/dashboard');
    } else {
      router.replace('/support/login');
    }
  }, [hydrated, session, router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <LoadingState message="Opening Customer Support Portal..." />
    </div>
  );
}
