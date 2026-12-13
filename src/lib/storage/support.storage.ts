import { STORAGE_KEYS } from './storageKeys';
import { getAll, setItem, updateById, upsertById } from './storageManager';
import type { SupportTicket } from '@/types';

export const supportStorage = {
  getAll: (): SupportTicket[] =>
    getAll<SupportTicket>(STORAGE_KEYS.SUPPORT_TICKETS).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    ),
  saveAll: (tickets: SupportTicket[]) => setItem(STORAGE_KEYS.SUPPORT_TICKETS, tickets),
  findById: (id: string): SupportTicket | undefined =>
    getAll<SupportTicket>(STORAGE_KEYS.SUPPORT_TICKETS).find((t) => t.id === id),
  upsert: (ticket: SupportTicket) => upsertById(STORAGE_KEYS.SUPPORT_TICKETS, ticket),
  update: (id: string, updater: (t: SupportTicket) => SupportTicket) =>
    updateById<SupportTicket>(STORAGE_KEYS.SUPPORT_TICKETS, id, updater),
};
