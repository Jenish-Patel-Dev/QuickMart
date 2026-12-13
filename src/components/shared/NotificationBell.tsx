'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck } from 'lucide-react';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { notificationService } from '@/services';
import { formatRelativeTime } from '@/lib/utils/format';
import { NeuBadge, NeuButton, NeuDrawer } from '@/components/ui';
import type { UserRole } from '@/types';

export function NotificationBell({ roleOverride }: { roleOverride?: UserRole }) {
  const [open, setOpen] = useState(false);
  const session = useQuickMartStore((s) => s.session);
  const refresh = useQuickMartStore((s) => s.refresh);
  const revision = useQuickMartStore((s) => s.revision);

  const role = roleOverride ?? session?.role ?? 'BUYER';
  const items = notificationService.getForRoleOrUser(role, session?.userId);
  const unreadCount = items.filter((n) => !n.isRead).length;

  void revision;

  return (
    <>
      <NeuButton
        size="icon"
        variant="default"
        onClick={() => setOpen(true)}
        aria-label="Open notifications"
        className="relative"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 h-5 min-w-5 px-1 rounded-full bg-[var(--qm-primary)] text-[var(--qm-primary-fg)] text-[10px] font-bold flex items-center justify-center shadow">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </NeuButton>

      <NeuDrawer open={open} onClose={() => setOpen(false)} title="Notifications">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--qm-text-muted)]">
              {unreadCount} unread alert{unreadCount === 1 ? '' : 's'} (Demo local alerts)
            </span>
            {unreadCount > 0 && (
              <NeuButton
                size="sm"
                variant="ghost"
                onClick={() => {
                  notificationService.markAllAsRead(role, session?.userId);
                  refresh();
                }}
              >
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </NeuButton>
            )}
          </div>

          {items.length === 0 ? (
            <div className="neu-inset rounded-[16px] p-6 text-center text-sm text-[var(--qm-text-muted)]">
              No notifications yet.
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((n) => (
                <div
                  key={n.id}
                  onClick={() => {
                    if (!n.isRead) {
                      notificationService.markAsRead(n.id);
                      refresh();
                    }
                  }}
                  className={`rounded-[16px] p-3.5 transition-all cursor-pointer ${
                    n.isRead ? 'neu-inset-sm opacity-80' : 'neu-raised-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-[var(--qm-text)]">{n.title}</p>
                    <NeuBadge tone={n.isRead ? 'neutral' : 'primary'}>{n.type}</NeuBadge>
                  </div>
                  <p className="text-xs text-[var(--qm-text-muted)] mt-1">{n.message}</p>
                  <div className="flex items-center justify-between mt-2.5">
                    <span className="text-[11px] text-[var(--qm-text-muted)]">
                      {formatRelativeTime(n.createdAt)}
                    </span>
                    {n.linkUrl && (
                      <Link
                        href={n.linkUrl}
                        onClick={() => setOpen(false)}
                        className="text-xs font-semibold text-[var(--qm-primary)] hover:underline"
                      >
                        View →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </NeuDrawer>
    </>
  );
}
