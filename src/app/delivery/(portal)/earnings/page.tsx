'use client';

import { Award, CheckCircle2, IndianRupee } from 'lucide-react';
import { deliveryService } from '@/services';
import { formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuCard, StatCard } from '@/components/ui';

export default function DeliveryEarningsPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  void revision;

  const partnerId = session?.deliveryPartnerId ?? 'del_1';
  const partner = deliveryService.getById(partnerId);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Rider Earnings &amp; Incentives</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Base ₹45 per completed delivery + ₹15 high-value order incentive.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total Earnings"
          value={formatINR(partner?.totalEarnings ?? 0)}
          icon={<IndianRupee className="h-5 w-5" />}
          tone="primary"
        />
        <StatCard
          label="Bonus Incentives"
          value={formatINR(partner?.incentivesEarned ?? 0)}
          icon={<Award className="h-5 w-5" />}
          tone="warning"
        />
        <StatCard
          label="Completed Deliveries"
          value={partner?.completedDeliveries ?? 0}
          icon={<CheckCircle2 className="h-5 w-5" />}
          tone="success"
        />
      </div>

      <NeuCard variant="raised" padding="md">
        <p className="text-sm text-[var(--qm-text-muted)]">
          Demo payout cycle: Earnings increment automatically in <code>localStorage</code> each time
          you complete a delivery via OTP verification.
        </p>
      </NeuCard>
    </div>
  );
}
