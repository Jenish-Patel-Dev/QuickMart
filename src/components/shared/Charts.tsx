'use client';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { NeuCard } from '@/components/ui';
import { formatINR } from '@/lib/utils/format';

export function RevenueAreaChart({
  title,
  data,
}: {
  title: string;
  data: { date: string; revenue: number; orders: number }[];
}) {
  return (
    <NeuCard variant="raised" padding="md" className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-[var(--qm-text)]">{title}</h3>
        <span className="text-xs text-[var(--qm-text-muted)]">Live Local Data</span>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="qmRevGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
            <Tooltip
              formatter={(value: number) => [formatINR(value), 'Revenue']}
              contentStyle={{
                backgroundColor: 'var(--qm-surface-elevated)',
                borderColor: 'var(--qm-border)',
                borderRadius: '14px',
                color: 'var(--qm-text)',
                fontSize: '12px',
              }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#10b981"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#qmRevGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </NeuCard>
  );
}

export function CategoryBarChart({
  title,
  data,
}: {
  title: string;
  data: { category: string; sales: number }[];
}) {
  return (
    <NeuCard variant="raised" padding="md" className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-[var(--qm-text)]">{title}</h3>
        <span className="text-xs text-[var(--qm-text-muted)]">INR Sales</span>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.slice(0, 6)} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
            <XAxis dataKey="category" tick={{ fontSize: 10, fill: '#94a3b8' }} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
            <Tooltip
              formatter={(value: number) => [formatINR(value), 'Sales']}
              contentStyle={{
                backgroundColor: 'var(--qm-surface-elevated)',
                borderColor: 'var(--qm-border)',
                borderRadius: '14px',
                color: 'var(--qm-text)',
                fontSize: '12px',
              }}
            />
            <Bar dataKey="sales" fill="#059669" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </NeuCard>
  );
}
