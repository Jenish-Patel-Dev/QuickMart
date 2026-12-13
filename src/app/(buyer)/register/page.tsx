'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { buyerRegisterSchema } from '@/lib/validation/schemas';
import { authService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuButton, NeuCard, NeuInput } from '@/components/ui';

export default function BuyerRegisterPage() {
  const router = useRouter();
  const refresh = useQuickMartStore((s) => s.refresh);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = buyerRegisterSchema.safeParse(form);
    if (!parsed.success) {
      const nextErr: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        nextErr[String(i.path[0])] = i.message;
      });
      setErrors(nextErr);
      return;
    }
    setErrors({});
    const res = authService.registerBuyer(parsed.data);
    if (!res.ok) {
      toast.error(res.error ?? 'Registration failed');
      return;
    }
    refresh();
    toast.success('Account created! Welcome to QuickMart.');
    router.push('/');
  };

  return (
    <div className="max-w-md mx-auto py-8">
      <NeuCard variant="elevated" padding="lg" className="space-y-6">
        <div>
          <NeuBadge tone="primary" className="mb-2">NEW CUSTOMER</NeuBadge>
          <h1 className="text-2xl font-extrabold text-[var(--qm-text)]">Create Account</h1>
          <p className="text-sm text-[var(--qm-text-muted)] mt-1">
            Register a demo buyer account persisted in browser localStorage.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <NeuInput
            label="Full Name"
            placeholder="Riya Patel"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            error={errors.name}
          />
          <NeuInput
            label="Email"
            type="email"
            placeholder="riya@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            error={errors.email}
          />
          <NeuInput
            label="Phone Number"
            placeholder="+91 98765 00000"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            error={errors.phone}
          />
          <NeuInput
            label="Demo Password"
            type="password"
            placeholder="Minimum 4 characters"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            error={errors.password}
          />
          <NeuButton type="submit" variant="primary" size="lg" className="w-full">
            Create Demo Account
          </NeuButton>
        </form>

        <p className="text-center text-xs text-[var(--qm-text-muted)]">
          Already have an account?{' '}
          <Link href="/login" className="font-bold text-[var(--qm-primary)] hover:underline">
            Sign in
          </Link>
        </p>
      </NeuCard>
    </div>
  );
}
