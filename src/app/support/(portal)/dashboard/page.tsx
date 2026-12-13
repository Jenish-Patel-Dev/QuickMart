'use client';

import Link from 'next/link';
import { AlertTriangle, CheckCircle2, Clock, Ticket } from 'lucide-react';
import { analyticsService, supportService } from '@/services';
import { formatRelativeTime } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuButton, NeuCard, StatCard } from '@/components/ui';

export default function SupportDashboardPage() {
  const revision = useQuickMartStore((s) => s.revision);
  void revision;

  const m = analyticsService.getSupportMetrics();
  const tickets = supportService.getAll().slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Support Operations</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Track open customer tickets, escalations, and refund resolutions.
          </p>
        </div>
        <Link href="/support/tickets">
          <NeuButton variant="primary">Manage All Tickets</NeuButton>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Open Tickets"
          value={m.open}
          sublabel={`${m.total} total tickets`}
          icon={<Ticket className="h-5 w-5" />}
          tone="warning"
        />
        <StatCard
          label="In Progress"
          value={m.inProgress}
          icon={<Clock className="h-5 w-5" />}
          tone="info"
        />
        <StatCard
          label="Escalated / Urgent"
          value={`${m.escalated} / ${m.urgent}`}
          icon={<AlertTriangle className="h-5 w-5" />}
          tone="danger"
        />
        <StatCard
          label="Resolved"
          value={m.resolved}
          icon={<CheckCircle2 className="h-5 w-5" />}
          tone="success"
        />
      </div>

      <NeuCard variant="raised" padding="md" className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold">Recent Ticket Queue</h3>
          <Link href="/support/tickets" className="text-xs font-bold text-[var(--qm-primary)] hover:underline">
            View Queue →
          </Link>
        </div>
        <div className="space-y-2.5">
          {tickets.map((t) => (
            <div
              key={t.id}
              className="neu-inset-sm rounded-[14px] p-3.5 flex flex-wrap items-center justify-between gap-2"
            >
              <div>
                <p className="text-sm font-bold">
                  <span className="font-mono text-[var(--qm-primary)] mr-2">{t.ticketNumber}</span>
                  {t.subject}
                </p>
                <p className="text-xs text-[var(--qm-text-muted)]">
                  {t.customerName} {t.orderNumber ? `· Order ${t.orderNumber}` : ''} ·{' '}
                  {formatRelativeTime(t.updatedAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <NeuBadge tone={t.priority === 'HIGH' || t.priority === 'URGENT' ? 'danger' : 'info'}>
                  {t.priority}
                </NeuBadge>
                <NeuBadge tone={t.status === 'RESOLVED' ? 'success' : 'warning'}>
                  {t.status}
                </NeuBadge>
              </div>
            </div>
          ))}
        </div>
      </NeuCard>
    </div>
  );
}
