'use client';

import { IndianRupee, Percent, RefreshCw, Wallet } from 'lucide-react';
import { sellerService } from '@/services';
import { formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuCard, StatCard } from '@/components/ui';

export default function SellerEarningsPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  void revision;

  const sellerId = session?.sellerId ?? 'sel_1';
  const fin = sellerService.getFinancialSummary(sellerId);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Earnings &amp; Commissions</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Calculated dynamically from shared marketplace order records.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Gross Sales"
          value={formatINR(fin.grossSales)}
          icon={<IndianRupee className="h-5 w-5" />}
          tone="primary"
        />
        <StatCard
          label={`Commission (${fin.commissionRate}%)`}
          value={formatINR(fin.commissionAmount)}
          icon={<Percent className="h-5 w-5" />}
          tone="warning"
        />
        <StatCard
          label="Refund Deductions"
          value={formatINR(fin.refundDeductions)}
          icon={<RefreshCw className="h-5 w-5" />}
          tone="danger"
        />
        <StatCard
          label="Net Earnings"
          value={formatINR(fin.netEarnings)}
          icon={<Wallet className="h-5 w-5" />}
          tone="success"
        />
      </div>

      <NeuCard variant="raised" padding="md" className="space-y-3">
        <h3 className="text-base font-bold text-[var(--qm-text)]">Settlement Breakdown</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-[var(--qm-text-muted)]">Net Earned to Date</span>
            <span className="font-bold">{formatINR(fin.netEarnings)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--qm-text-muted)]">Paid Out</span>
            <span className="font-bold text-emerald-600">{formatINR(fin.paidPayout)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--qm-text-muted)]">Pending Payout Requests</span>
            <span className="font-bold text-amber-600">{formatINR(fin.pendingPayout)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-[var(--qm-border-subtle)] text-base font-extrabold">
            <span>Available to Withdraw</span>
            <span className="text-[var(--qm-primary)]">{formatINR(fin.availableForPayout)}</span>
          </div>
        </div>
      </NeuCard>
    </div>
  );
}
