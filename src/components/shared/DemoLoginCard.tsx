'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldAlert, Sparkles, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { authService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { QuickMartLogo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { NeuBadge, NeuButton, NeuCard, NeuInput } from '@/components/ui';
import type { UserRole } from '@/types';

export function DemoLoginCard({
  role,
  portalName,
  subtitle,
  demoEmail,
  demoPassword = 'demo123',
  redirectTo,
  registerHref,
}: {
  role: UserRole;
  portalName: string;
  subtitle: string;
  demoEmail: string;
  demoPassword?: string;
  redirectTo: string;
  registerHref?: string;
}) {
  const router = useRouter();
  const refresh = useQuickMartStore((s) => s.refresh);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = authService.login(email, password, role);
    if (!res.ok) {
      setError(res.error ?? 'Login failed');
      toast.error(res.error ?? 'Login failed');
      return;
    }
    refresh();
    toast.success(`Signed in to ${portalName}`);
    router.push(redirectTo);
  };

  const quickFillAndLogin = () => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    const res = authService.login(demoEmail, demoPassword, role);
    if (res.ok) {
      refresh();
      toast.success(`Signed in as demo ${role.toLowerCase()}`);
      router.push(redirectTo);
    } else {
      setError(res.error ?? 'Demo login failed');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-4 sm:p-6 bg-[var(--qm-bg)]">
      <div className="max-w-md w-full mx-auto flex items-center justify-between pt-2">
        <QuickMartLogo href="/" subtitle={portalName} />
        <ThemeToggle />
      </div>

      <div className="max-w-md w-full mx-auto my-8">
        <NeuCard variant="elevated" padding="lg" className="space-y-6">
          <div>
            <NeuBadge tone="primary" className="mb-2">
              {role} PORTAL
            </NeuBadge>
            <h1 className="text-2xl font-extrabold text-[var(--qm-text)]">{portalName}</h1>
            <p className="text-sm text-[var(--qm-text-muted)] mt-1">{subtitle}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <NeuInput
              label="Email Address"
              type="email"
              placeholder={demoEmail}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <NeuInput
              label="Demo Password"
              type="password"
              placeholder="Enter demo password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {error && (
              <div className="rounded-[12px] bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-xs font-medium text-[var(--qm-danger)]">
                {error}
              </div>
            )}
            <NeuButton type="submit" variant="primary" size="lg" className="w-full">
              Sign In to {portalName}
            </NeuButton>
          </form>

          {/* Development Demo Helper */}
          <NeuCard variant="inset" padding="sm" className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--qm-primary)] flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" /> Demo Account Helper
              </span>
              <span className="text-[10px] font-mono text-[var(--qm-text-muted)]">
                localStorage Demo
              </span>
            </div>
            <p className="text-xs font-mono text-[var(--qm-text)]">
              Email: <span className="font-bold">{demoEmail}</span> · Pass:{' '}
              <span className="font-bold">{demoPassword}</span>
            </p>
            <NeuButton variant="secondary" size="sm" onClick={quickFillAndLogin} className="w-full">
              One-Click Demo Sign In
            </NeuButton>
          </NeuCard>

          <div className="flex items-start gap-2 text-[11px] text-[var(--qm-text-muted)]">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-500" />
            <span>
              Demo authentication stores session state in browser <code>localStorage</code> and is
              not production security.
            </span>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[var(--qm-border-subtle)] text-xs">
            <Link href="/" className="text-[var(--qm-text-muted)] hover:text-[var(--qm-primary)] inline-flex items-center gap-1 font-semibold">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Storefront
            </Link>
            {registerHref && (
              <Link href={registerHref} className="font-bold text-[var(--qm-primary)] hover:underline">
                Create Account →
              </Link>
            )}
          </div>
        </NeuCard>
      </div>

      <p className="text-center text-xs text-[var(--qm-text-muted)] pb-2">
        QuickMart Multi-Vendor Quick Commerce · LocalStorage Architecture
      </p>
    </div>
  );
}
