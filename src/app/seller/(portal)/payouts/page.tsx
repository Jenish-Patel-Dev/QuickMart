'use client';

import { Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { sellerService } from '@/services';
import { formatDateTime, formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuButton, NeuCard, NeuTable } from '@/components/ui';

export default function SellerPayoutsPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);
  void revision;

  const sellerId = session?.sellerId ?? 'sel_1';
  const fin = sellerService.getFinancialSummary(sellerId);

  const handleRequest = () => {
    const res = sellerService.requestPayout(sellerId);
    if (!res.ok) toast.error(res.error);
    else {
      refresh();
      toast.success(`Demo payout requested (${res.payout?.referenceId})`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Payouts</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Request simulated NEFT payouts and inspect settlement history.
          </p>
        </div>
        <NeuButton variant="primary" onClick={handleRequest}>
          <Wallet className="h-4 w-4" /> Request Payout ({formatINR(fin.availableForPayout)})
        </NeuButton>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <NeuCard variant="raised-sm" padding="md">
          <p className="text-xs font-bold uppercase text-[var(--qm-text-muted)]">Available Balance</p>
          <p className="text-2xl font-extrabold text-[var(--qm-primary)] mt-1">
            {formatINR(fin.availableForPayout)}
          </p>
        </NeuCard>
        <NeuCard variant="raised-sm" padding="md">
          <p className="text-xs font-bold uppercase text-[var(--qm-text-muted)]">Pending Payouts</p>
          <p className="text-2xl font-extrabold text-amber-500 mt-1">
            {formatINR(fin.pendingPayout)}
          </p>
        </NeuCard>
        <NeuCard variant="raised-sm" padding="md">
          <p className="text-xs font-bold uppercase text-[var(--qm-text-muted)]">Paid Payouts</p>
          <p className="text-2xl font-extrabold text-emerald-500 mt-1">
            {formatINR(fin.paidPayout)}
          </p>
        </NeuCard>
      </div>

      <NeuTable
        data={fin.payouts}
        keyExtractor={(p) => p.id}
        emptyTitle="No payouts yet"
        emptyDescription="Payout requests appear here once submitted."
        columns={[
          { key: 'ref', header: 'Demo Reference', render: (p) => <span className="font-mono font-bold">{p.referenceId}</span> },
          { key: 'gross', header: 'Gross', render: (p) => formatINR(p.grossAmount) },
          { key: 'comm', header: 'Commission', render: (p) => `-${formatINR(p.commissionAmount)}` },
          { key: 'net', header: 'Net Payout', render: (p) => <span className="font-extrabold">{formatINR(p.netAmount)}</span> },
          {
            key: 'status',
            header: 'Status',
            render: (p) => <NeuBadge tone={p.status === 'PAID' ? 'success' : 'warning'}>{p.status}</NeuBadge>,
          },
          { key: 'date', header: 'Requested', render: (p) => formatDateTime(p.requestedAt) },
        ]}
      />
    </div>
  );
}
