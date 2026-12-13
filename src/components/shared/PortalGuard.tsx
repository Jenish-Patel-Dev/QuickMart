'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { LoadingState } from '@/components/ui';
import type { UserRole } from '@/types';

export function PortalGuard({
  allowedRoles,
  loginPath,
  children,
}: {
  allowedRoles: UserRole[];
  loginPath: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const hydrated = useQuickMartStore((s) => s.hydrated);
  const session = useQuickMartStore((s) => s.session);

  useEffect(() => {
    if (!hydrated) return;
    if (!session) {
      router.replace(loginPath);
      return;
    }
    if (!allowedRoles.includes(session.role)) {
      router.replace('/unauthorized');
    }
  }, [hydrated, session, allowedRoles, loginPath, router]);

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingState message="Loading portal session..." />
      </div>
    );
  }

  if (!session || !allowedRoles.includes(session.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingState message="Redirecting..." />
      </div>
    );
  }

  return <>{children}</>;
}
