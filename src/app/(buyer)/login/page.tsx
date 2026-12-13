'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sparkles, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { authService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuButton, NeuCard, NeuInput } from '@/components/ui';

export default function BuyerLoginPage() {
  const router = useRouter();
  const refresh = useQuickMartStore((s) => s.refresh);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = authService.login(email, password, 'BUYER');
    if (!res.ok) {
      setError(res.error ?? 'Login failed');
      toast.error(res.error ?? 'Login failed');
      return;
    }
    refresh();
    toast.success(`Welcome back, ${res.session?.name}!`);
    router.push('/');
  };

  const quickLogin = () => {
    const res = authService.login('buyer@quickmart.demo', 'demo123', 'BUYER');
    if (res.ok) {
      refresh();
      toast.success('Signed in as demo buyer Aarav Sharma');
      router.push('/');
    }
  };

  return (
    <div className="max-w-md mx-auto py-8">
      <NeuCard variant="elevated" padding="lg" className="space-y-6">
        <div>
          <NeuBadge tone="primary" className="mb-2">CUSTOMER LOGIN</NeuBadge>
          <h1 className="text-2xl font-extrabold text-[var(--qm-text)]">Sign in to QuickMart</h1>
          <p className="text-sm text-[var(--qm-text-muted)] mt-1">
            Access your saved addresses, wishlist, and live order tracking.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <NeuInput
            label="Email Address"
            type="email"
            placeholder="buyer@quickmart.demo"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <NeuInput
            label="Demo Password"
            type="password"
            placeholder="demo123"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && (
            <p className="text-xs font-medium text-[var(--qm-danger)] bg-red-500/10 rounded-[10px] px-3 py-2">
              {error}
            </p>
          )}
          <NeuButton type="submit" variant="primary" size="lg" className="w-full">
            Sign In
          </NeuButton>
        </form>

        <NeuCard variant="inset" padding="sm" className="space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--qm-primary)] flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" /> Demo Buyer Credentials
          </p>
          <p className="text-xs font-mono text-[var(--qm-text)]">
            buyer@quickmart.demo / demo123
          </p>
          <NeuButton variant="secondary" size="sm" onClick={quickLogin} className="w-full">
            One-Click Demo Buyer Sign In
          </NeuButton>
        </NeuCard>

        <div className="flex items-start gap-2 text-[11px] text-[var(--qm-text-muted)]">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
          <span>Demo auth uses localStorage and is not production security.</span>
        </div>

        <p className="text-center text-xs text-[var(--qm-text-muted)] pt-2 border-t border-[var(--qm-border-subtle)]">
          New to QuickMart?{' '}
          <Link href="/register" className="font-bold text-[var(--qm-primary)] hover:underline">
            Create a customer account
          </Link>
        </p>
      </NeuCard>
    </div>
  );
}
