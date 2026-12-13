import { auditStorage, notificationsStorage, generateId } from '@/lib/storage';
import type { AppNotification, AuditLog, UserRole } from '@/types';

export const notificationService = {
  getForRoleOrUser(role?: UserRole, userId?: string): AppNotification[] {
    const all = notificationsStorage.getAll();
    return all.filter((n) => {
      if (userId && n.recipientUserId === userId) return true;
      if (role && n.recipientRole === role && !n.recipientUserId) return true;
      return false;
    });
  },

  getAll(): AppNotification[] {
    return notificationsStorage.getAll();
  },

  notify(input: Omit<AppNotification, 'id' | 'isRead' | 'createdAt'>): AppNotification {
    const record: AppNotification = {
      ...input,
      id: generateId('not'),
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    notificationsStorage.add(record);
    return record;
  },

  markAsRead(id: string): void {
    notificationsStorage.markRead(id);
  },

  markAllAsRead(role?: UserRole, userId?: string): void {
    const all = notificationsStorage.getAll();
    const next = all.map((n) => {
      const matches =
        (userId && n.recipientUserId === userId) ||
        (role && n.recipientRole === role && !n.recipientUserId);
      return matches ? { ...n, isRead: true } : n;
    });
    notificationsStorage.saveAll(next);
  },

  logAudit(input: Omit<AuditLog, 'id' | 'createdAt'>): AuditLog {
    const entry: AuditLog = {
      ...input,
      id: generateId('aud'),
      createdAt: new Date().toISOString(),
    };
    auditStorage.add(entry);
    return entry;
  },

  getAuditLogs(): AuditLog[] {
    return auditStorage.getAll();
  },
};
