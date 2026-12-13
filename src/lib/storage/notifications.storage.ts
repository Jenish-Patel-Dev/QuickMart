import { STORAGE_KEYS } from './storageKeys';
import { getAll, setItem, updateById } from './storageManager';
import type { AppNotification } from '@/types';

export const notificationsStorage = {
  getAll: (): AppNotification[] =>
    getAll<AppNotification>(STORAGE_KEYS.NOTIFICATIONS).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
  saveAll: (items: AppNotification[]) => setItem(STORAGE_KEYS.NOTIFICATIONS, items),
  add: (notification: AppNotification) => {
    const current = getAll<AppNotification>(STORAGE_KEYS.NOTIFICATIONS);
    return setItem(STORAGE_KEYS.NOTIFICATIONS, [notification, ...current].slice(0, 200));
  },
  markRead: (id: string) =>
    updateById<AppNotification>(STORAGE_KEYS.NOTIFICATIONS, id, (n) => ({
      ...n,
      isRead: true,
    })),
};
