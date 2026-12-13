'use client';

import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { toast } from 'sonner';
import { sellerService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { NeuButton, NeuCard, NeuInput } from '@/components/ui';

export default function SellerSettingsPage() {
  const session = useQuickMartStore((s) => s.session);
  const hydrated = useQuickMartStore((s) => s.hydrated);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);
  const sellerId = session?.sellerId ?? 'sel_1';
  const seller = sellerService.getById(sellerId);

  const [form, setForm] = useState({
    storeName: seller?.storeName ?? '',
    ownerName: seller?.ownerName ?? '',
    phone: seller?.phone ?? '',
    businessType: seller?.businessType ?? '',
    address: seller?.address ?? '',
    city: seller?.city ?? '',
    pincode: seller?.pincode ?? '',
  });

  useEffect(() => {
    const fresh = sellerService.getById(sellerId);
    if (fresh) {
      setForm({
        storeName: fresh.storeName,
        ownerName: fresh.ownerName,
        phone: fresh.phone,
        businessType: fresh.businessType,
        address: fresh.address,
        city: fresh.city,
        pincode: fresh.pincode,
      });
    }
  }, [hydrated, revision, sellerId]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    sellerService.updateProfile(sellerId, form);
    refresh();
    toast.success('Store settings saved to localStorage');
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Store Settings</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Update business profile and interface preferences.
          </p>
        </div>
        <ThemeToggle showLabel />
      </div>

      <NeuCard variant="raised" padding="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NeuInput
              label="Store Name"
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              required
            />
            <NeuInput
              label="Owner Name"
              value={form.ownerName}
              onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NeuInput
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
            <NeuInput
              label="Business Type"
              value={form.businessType}
              onChange={(e) => setForm({ ...form, businessType: e.target.value })}
              required
            />
          </div>
          <NeuInput
            label="Address"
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
              value={form.pincode}
              onChange={(e) => setForm({ ...form, pincode: e.target.value })}
              required
            />
          </div>
          <NeuButton type="submit" variant="primary">
            <Save className="h-4 w-4" /> Save Settings
          </NeuButton>
        </form>
      </NeuCard>
    </div>
  );
}
