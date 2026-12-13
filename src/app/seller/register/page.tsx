'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { sellerRegisterSchema } from '@/lib/validation/schemas';
import { authService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { QuickMartLogo } from '@/components/shared/Logo';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { NeuBadge, NeuButton, NeuCard, NeuInput } from '@/components/ui';

export default function SellerRegisterPage() {
  const router = useRouter();
  const refresh = useQuickMartStore((s) => s.refresh);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    storeName: '',
    businessType: 'Grocery & Fresh Produce',
    city: 'Bengaluru',
    pincode: '560034',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = sellerRegisterSchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        next[String(i.path[0])] = i.message;
      });
      setErrors(next);
      return;
    }
    setErrors({});
    const res = authService.registerSeller(parsed.data);
    if (!res.ok) {
      toast.error(res.error ?? 'Seller registration failed');
      return;
    }
    refresh();
    toast.success('Seller account created! Complete demo KYC onboarding.');
    router.push('/seller/onboarding');
  };

  return (
    <div className="min-h-screen p-4 sm:p-6 bg-[var(--qm-bg)] flex flex-col justify-between">
      <div className="max-w-lg w-full mx-auto flex items-center justify-between pt-2">
        <QuickMartLogo href="/" subtitle="Seller Signup" />
        <ThemeToggle />
      </div>

      <div className="max-w-lg w-full mx-auto my-8">
        <NeuCard variant="elevated" padding="lg" className="space-y-6">
          <div>
            <NeuBadge tone="primary" className="mb-2">VENDOR ONBOARDING</NeuBadge>
            <h1 className="text-2xl font-extrabold text-[var(--qm-text)]">Register Your Store</h1>
            <p className="text-sm text-[var(--qm-text-muted)] mt-1">
              Start selling on QuickMart. Stores go live once approved by Super Admin.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <NeuInput
                label="Owner Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                error={errors.name}
              />
              <NeuInput
                label="Store Name"
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                error={errors.storeName}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <NeuInput
                label="Business Email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                error={errors.email}
              />
              <NeuInput
                label="Phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                error={errors.phone}
              />
            </div>
            <NeuInput
              label="Business Category"
              value={form.businessType}
              onChange={(e) => setForm({ ...form, businessType: e.target.value })}
              error={errors.businessType}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <NeuInput
                label="City"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                error={errors.city}
              />
              <NeuInput
                label="Pincode"
                maxLength={6}
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                error={errors.pincode}
              />
            </div>
            <NeuInput
              label="Demo Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              error={errors.password}
            />

            <NeuButton type="submit" variant="primary" size="lg" className="w-full">
              Create Seller Store
            </NeuButton>
          </form>

          <p className="text-center text-xs text-[var(--qm-text-muted)]">
            Already registered?{' '}
            <Link href="/seller/login" className="font-bold text-[var(--qm-primary)] hover:underline">
              Seller Sign In
            </Link>
          </p>
        </NeuCard>
      </div>

      <div />
    </div>
  );
}
