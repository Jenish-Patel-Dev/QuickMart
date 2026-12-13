'use client';

import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { sellerService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuButton, NeuCard, NeuInput } from '@/components/ui';

export default function SellerOnboardingPage() {
  const session = useQuickMartStore((s) => s.session);
  const hydrated = useQuickMartStore((s) => s.hydrated);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);
  const sellerId = session?.sellerId ?? 'sel_1';
  const seller = sellerService.getById(sellerId);

  const [form, setForm] = useState({
    storeName: seller?.storeName ?? '',
    businessType: seller?.businessType ?? '',
    gstDemoNumber: seller?.gstDemoNumber ?? '29DEMO1234F1Z5',
    panDemoNumber: seller?.panDemoNumber ?? 'DEMOP1234A',
    address: seller?.address ?? '',
    city: seller?.city ?? '',
    pincode: seller?.pincode ?? '',
  });

  useEffect(() => {
    const fresh = sellerService.getById(sellerId);
    if (fresh) {
      setForm({
        storeName: fresh.storeName,
        businessType: fresh.businessType,
        gstDemoNumber: fresh.gstDemoNumber,
        panDemoNumber: fresh.panDemoNumber,
        address: fresh.address,
        city: fresh.city,
        pincode: fresh.pincode,
      });
    }
  }, [hydrated, revision, sellerId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sellerService.submitKycDemo(sellerId, form);
    refresh();
    toast.success('Demo KYC submitted! Admin can approve your store from /admin/sellers.');
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Store Onboarding &amp; Demo KYC</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Demonstration KYC workflow — do not submit real government tax/ID documents.
          </p>
        </div>
        <div className="flex gap-2">
          <NeuBadge tone={seller?.kycStatus === 'VERIFIED' ? 'success' : 'warning'}>
            KYC: {seller?.kycStatus}
          </NeuBadge>
          <NeuBadge tone={seller?.approvalStatus === 'APPROVED' ? 'success' : 'warning'}>
            Store: {seller?.approvalStatus}
          </NeuBadge>
        </div>
      </div>

      <NeuCard variant="raised" padding="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <NeuInput
            label="Store Display Name"
            value={form.storeName}
            onChange={(e) => setForm({ ...form, storeName: e.target.value })}
            required
          />
          <NeuInput
            label="Business Type"
            value={form.businessType}
            onChange={(e) => setForm({ ...form, businessType: e.target.value })}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NeuInput
              label="Demo GST Reference"
              value={form.gstDemoNumber}
              onChange={(e) => setForm({ ...form, gstDemoNumber: e.target.value })}
              required
            />
            <NeuInput
              label="Demo PAN Reference"
              value={form.panDemoNumber}
              onChange={(e) => setForm({ ...form, panDemoNumber: e.target.value })}
              required
            />
          </div>
          <NeuInput
            label="Store Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NeuInput
              label="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              required
            />
            <NeuInput
              label="Pincode"
              maxLength={6}
              value={form.pincode}
              onChange={(e) => setForm({ ...form, pincode: e.target.value })}
              required
            />
          </div>
          <NeuButton type="submit" variant="primary" size="lg">
            <ShieldCheck className="h-4 w-4" /> Submit Demo KYC for Review
          </NeuButton>
        </form>
      </NeuCard>
    </div>
  );
}
