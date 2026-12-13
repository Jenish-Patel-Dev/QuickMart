'use client';

import { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { toast } from 'sonner';
import { getStorageUsageSummary } from '@/lib/storage';
import { settingsService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import {
  ConfirmDialog,
  NeuButton,
  NeuCard,
  NeuInput,
} from '@/components/ui';

export default function AdminSettingsPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const settings = settingsService.get();
  const [form, setForm] = useState({
    brandName: settings.brandName,
    tagline: settings.tagline,
    taxPercent: settings.taxPercent,
    deliveryFee: settings.deliveryFee,
    handlingFee: settings.handlingFee,
    freeDeliveryThreshold: settings.freeDeliveryThreshold,
    defaultCommissionPercent: settings.defaultCommissionPercent,
  });
  const [resetOpen, setResetOpen] = useState(false);

  void revision;
  const usage = getStorageUsageSummary();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    settingsService.update(form, session?.userId ?? 'usr_admin_1', session?.name ?? 'Admin');
    refresh();
    toast.success('Platform settings saved!');
  };

  const handleResetDemo = () => {
    settingsService.resetAllDemoData();
    refresh();
    toast.success('All QuickMart demo data has been reset to factory defaults!');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Platform Settings</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Configure INR fees, taxes, branding, theme, and demo storage lifecycle.
          </p>
        </div>
        <ThemeToggle showLabel />
      </div>

      <NeuCard variant="raised" padding="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NeuInput
              label="Brand Name"
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
            />
            <NeuInput
              label="Tagline"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <NeuInput
              label="Demo Tax (%)"
              type="number"
              value={form.taxPercent}
              onChange={(e) => setForm({ ...form, taxPercent: Number(e.target.value) })}
            />
            <NeuInput
              label="Delivery Fee (₹)"
              type="number"
              value={form.deliveryFee}
              onChange={(e) => setForm({ ...form, deliveryFee: Number(e.target.value) })}
            />
            <NeuInput
              label="Handling Fee (₹)"
              type="number"
              value={form.handlingFee}
              onChange={(e) => setForm({ ...form, handlingFee: Number(e.target.value) })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NeuInput
              label="Free Delivery Threshold (₹)"
              type="number"
              value={form.freeDeliveryThreshold}
              onChange={(e) => setForm({ ...form, freeDeliveryThreshold: Number(e.target.value) })}
            />
            <NeuInput
              label="Default Commission (%)"
              type="number"
              value={form.defaultCommissionPercent}
              onChange={(e) => setForm({ ...form, defaultCommissionPercent: Number(e.target.value) })}
            />
          </div>

          <NeuButton type="submit" variant="primary">
            <Save className="h-4 w-4" /> Save Configuration
          </NeuButton>
        </form>
      </NeuCard>

      {/* Demo Data Management & Reset */}
      <NeuCard variant="inset" padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-extrabold text-[var(--qm-text)]">
              Demo Data &amp; LocalStorage Management
            </h3>
            <p className="text-xs text-[var(--qm-text-muted)] mt-1">
              Active storage footprint: <strong>{usage.keysCount} keys</strong> (~
              {(usage.bytesApprox / 1024).toFixed(1)} KB). Reset restores the original 49 demo
              products, sample orders, sellers, and coupons.
            </p>
          </div>
          <NeuButton variant="danger" onClick={() => setResetOpen(true)}>
            <RotateCcw className="h-4 w-4" /> Reset Demo Data
          </NeuButton>
        </div>
      </NeuCard>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleResetDemo}
        title="Reset all QuickMart demo data?"
        message="This will clear any orders, products, coupons, or tickets you created in browser localStorage and restore the initial demo seed."
        confirmLabel="Yes, Reset Demo Data"
      />
    </div>
  );
}
