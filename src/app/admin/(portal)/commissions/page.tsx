'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { sellerService, settingsService } from '@/services';
import { formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuButton, NeuCard, NeuInput, NeuTable } from '@/components/ui';

export default function AdminCommissionsPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const settings = settingsService.get();
  const [defaultRate, setDefaultRate] = useState(settings.defaultCommissionPercent);
  const [rates, setRates] = useState<Record<string, number>>({});

  void revision;
  const sellers = sellerService.getAll();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Commission &amp; Settlements</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Configure platform default and seller-specific commission percentages.
        </p>
      </div>

      <NeuCard variant="raised" padding="md" className="flex flex-wrap items-end gap-4 max-w-md">
        <div className="flex-1">
          <NeuInput
            label="Default Marketplace Commission (%)"
            type="number"
            min={0}
            max={50}
            value={defaultRate}
            onChange={(e) => setDefaultRate(Number(e.target.value))}
          />
        </div>
        <NeuButton
          variant="primary"
          className="h-11"
          onClick={() => {
            settingsService.update(
              { defaultCommissionPercent: defaultRate },
              session?.userId ?? 'usr_admin_1',
              session?.name ?? 'Admin'
            );
            refresh();
            toast.success(`Default commission updated to ${defaultRate}%`);
          }}
        >
          Save Default
        </NeuButton>
      </NeuCard>

      <NeuTable
        data={sellers}
        keyExtractor={(s) => s.id}
        columns={[
          { key: 'store', header: 'Seller Store', render: (s) => <span className="font-bold">{s.storeName}</span> },
          {
            key: 'gross',
            header: 'Gross Sales',
            render: (s) => formatINR(sellerService.getFinancialSummary(s.id).grossSales),
          },
          {
            key: 'earned',
            header: 'Platform Commission',
            render: (s) => formatINR(sellerService.getFinancialSummary(s.id).commissionAmount),
          },
          {
            key: 'net',
            header: 'Seller Net Earnings',
            render: (s) => formatINR(sellerService.getFinancialSummary(s.id).netEarnings),
          },
          {
            key: 'rate',
            header: 'Rate (%)',
            render: (s) => {
              const val = rates[s.id] ?? s.commissionRate;
              return (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={val}
                    onChange={(e) => setRates({ ...rates, [s.id]: Number(e.target.value) })}
                    className="neu-input w-20 h-9 rounded-[10px] px-2.5 text-xs font-mono"
                  />
                  <NeuButton
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      sellerService.updateCommissionRate(
                        s.id,
                        val,
                        session?.userId ?? 'usr_admin_1',
                        session?.name ?? 'Admin'
                      );
                      refresh();
                      toast.success(`Updated ${s.storeName} commission to ${val}%`);
                    }}
                  >
                    Apply
                  </NeuButton>
                </div>
              );
            },
          },
        ]}
      />
    </div>
  );
}
