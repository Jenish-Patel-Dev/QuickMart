'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';
import { initializeDemoData } from '@/lib/seed';
import { subscribeStorageErrors } from '@/lib/storage';
import { useQuickMartStore } from '@/store/useQuickMartStore';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const hydrate = useQuickMartStore((s) => s.hydrate);
  const refresh = useQuickMartStore((s) => s.refresh);

  useEffect(() => {
    initializeDemoData();
    hydrate();

    const unsubErr = subscribeStorageErrors((msg) => {
      toast.error(msg);
    });

    const onStorage = (e: StorageEvent) => {
      if (e.key && e.key.startsWith('quickmart_')) {
        refresh();
      }
    };

    const onLocalChange = () => {
      refresh();
    };

    window.addEventListener('storage', onStorage);
    window.addEventListener('quickmart:local-change', onLocalChange);

    return () => {
      unsubErr();
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('quickmart:local-change', onLocalChange);
    };
  }, [hydrate, refresh]);

  return <>{children}</>;
}
