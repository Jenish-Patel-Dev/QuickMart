'use client';

import Link from 'next/link';
import { ShieldAlert, ArrowRight, Home } from 'lucide-react';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { authService } from '@/services';
import { QuickMartLogo } from '@/components/shared/Logo';
import { NeuBadge, NeuButton, NeuCard } from '@/components/ui';

export default function UnauthorizedPage() {
  const session = useQuickMartStore((s) => s.session);
  const homeUrl = session ? authService.getPortalHomeForRole(session.role) : '/';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[var(--qm-bg)]">
      <div className="mb-8">
        <QuickMartLogo href="/" />
      </div>
      <NeuCard variant="elevated" padding="lg" className="max-w-lg w-full text-center space-y-5">
        <div className="neu-inset mx-auto h-16 w-16 rounded-[20px] flex items-center justify-center text-[var(--qm-danger)]">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <NeuBadge tone="danger">403 · ROLE ACCESS RESTRICTED</NeuBadge>
          <h1 className="text-2xl font-extrabold text-[var(--qm-text)]">
            Portal Access Not Permitted
          </h1>
          <p className="text-sm text-[var(--qm-text-muted)]">
            {session ? (
              <>
                You are currently signed in as <strong>{session.name}</strong> (
                <span className="font-mono">{session.role}</span>). That role does not have access
                to this portal.
              </>
            ) : (
              'Please sign in with an authorized role account to access this portal.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link href={homeUrl}>
            <NeuButton variant="primary">
              Go to My Portal <ArrowRight className="h-4 w-4" />
            </NeuButton>
          </Link>
          <Link href="/">
            <NeuButton variant="default">
              <Home className="h-4 w-4" /> Storefront
            </NeuButton>
          </Link>
        </div>

        <p className="text-[11px] text-[var(--qm-text-muted)] pt-2 border-t border-[var(--qm-border-subtle)]">
          Note: Role enforcement is simulated client-side via localStorage for demonstration only.
        </p>
      </NeuCard>
    </div>
  );
}
