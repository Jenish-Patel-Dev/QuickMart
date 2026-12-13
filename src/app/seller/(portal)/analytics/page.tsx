'use client';

import { useState } from 'react';
import { analyticsService } from '@/services';
import { formatINR } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { CategoryBarChart, RevenueAreaChart } from '@/components/shared/Charts';
import { NeuCard, NeuSelect } from '@/components/ui';

export default function SellerAnalyticsPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const [days, setDays] = useState<number>(0);
  void revision;

  const sellerId = session?.sellerId ?? 'sel_1';
  const series = analyticsService.getRevenueSeries({ sellerId, days });
  const catPerf = analyticsService.getCategoryPerformance({ sellerId, days });
  const top = analyticsService.getTopSellingProducts(sellerId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Seller Analytics</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Live charts derived exclusively from your store&apos;s order items.
          </p>
        </div>
        <div className="w-44">
          <NeuSelect value={String(days)} onChange={(e) => setDays(Number(e.target.value))}>
            <option value="0">All Time</option>
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
          </NeuSelect>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueAreaChart title="Your Store Revenue" data={series} />
        <CategoryBarChart title="Your Category Sales" data={catPerf} />
      </div>

      <NeuCard variant="raised" padding="md" className="space-y-3">
        <h3 className="text-base font-bold text-[var(--qm-text)]">Top Performing SKUs</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {top.map((item) => (
            <NeuCard key={item.name} variant="inset" padding="sm">
              <p className="text-sm font-bold text-[var(--qm-text)] truncate">{item.name}</p>
              <p className="text-xs text-[var(--qm-text-muted)] mt-1">
                {item.units} units · <strong className="text-[var(--qm-primary)]">{formatINR(item.revenue)}</strong>
              </p>
            </NeuCard>
          ))}
        </div>
      </NeuCard>
    </div>
  );
}
