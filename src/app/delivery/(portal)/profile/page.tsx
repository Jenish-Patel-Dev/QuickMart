'use client';

import { deliveryService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { NeuBadge, NeuCard } from '@/components/ui';

export default function DeliveryProfilePage() {
  const session = useQuickMartStore((s) => s.session);
  const partnerId = session?.deliveryPartnerId ?? 'del_1';
  const partner = deliveryService.getById(partnerId);

  return (
    <div className="max-w-xl space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Rider Profile</h2>
        <ThemeToggle showLabel />
      </div>

      <NeuCard variant="raised" padding="lg" className="space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-[var(--qm-text-muted)]">Name</span>
          <span className="font-bold">{partner?.name}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[var(--qm-text-muted)]">Email</span>
          <span className="font-mono">{partner?.email}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[var(--qm-text-muted)]">Phone</span>
          <span>{partner?.phone}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[var(--qm-text-muted)]">Vehicle</span>
          <span className="font-mono">
            {partner?.vehicleType} · {partner?.vehicleNumber}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[var(--qm-text-muted)]">Assigned Zone</span>
          <span className="font-semibold">{partner?.zone}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[var(--qm-text-muted)]">Account Status</span>
          <NeuBadge tone="success">{partner?.approvalStatus}</NeuBadge>
        </div>
      </NeuCard>
    </div>
  );
}
