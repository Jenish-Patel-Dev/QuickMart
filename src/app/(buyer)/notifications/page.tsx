'use client';

import Link from 'next/link';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationService } from '@/services';
import { formatRelativeTime } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { EmptyState, NeuBadge, NeuButton, NeuCard, NeuSkeleton } from '@/components/ui';

export default function BuyerNotificationsPage() {
  const hydrated = useQuickMartStore((s) => s.hydrated);
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  void revision;

  if (!hydrated) {
    return <NeuSkeleton className="h-64 w-full rounded-[24px]" />;
  }

  const items = notificationService.getForRoleOrUser('BUYER', session?.userId);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--qm-text)]">Notifications</h1>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Order updates, delivery alerts &amp; support replies (local demo alerts).
          </p>
        </div>
        {items.some((n) => !n.isRead) && (
          <NeuButton
            size="sm"
            variant="secondary"
            onClick={() => {
              notificationService.markAllAsRead('BUYER', session?.userId);
              refresh();
            }}
          >
            <CheckCheck className="h-4 w-4" /> Mark All Read
          </NeuButton>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="You're all caught up"
          description="Order confirmations and delivery alerts will appear here."
        />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <NeuCard
              key={n.id}
              variant={n.isRead ? 'inset' : 'raised-sm'}
              padding="md"
              className="flex flex-wrap items-center justify-between gap-3 cursor-pointer"
              onClick={() => {
                if (!n.isRead) {
                  notificationService.markAsRead(n.id);
                  refresh();
                }
              }}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-[var(--qm-text)]">{n.title}</h3>
                  <NeuBadge tone={n.isRead ? 'neutral' : 'primary'}>{n.type}</NeuBadge>
                </div>
                <p className="text-xs text-[var(--qm-text-muted)]">{n.message}</p>
                <p className="text-[11px] text-[var(--qm-text-muted)]">
                  {formatRelativeTime(n.createdAt)}
                </p>
              </div>
              {n.linkUrl && (
                <Link href={n.linkUrl}>
                  <NeuButton size="sm" variant="default">
                    View
                  </NeuButton>
                </Link>
              )}
            </NeuCard>
          ))}
        </div>
      )}
    </div>
  );
}
