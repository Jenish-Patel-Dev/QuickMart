import { STORAGE_KEYS } from './storageKeys';
import { getAll, setItem } from './storageManager';
import type { AuditLog } from '@/types';

export const auditStorage = {
  getAll: (): AuditLog[] =>
    getAll<AuditLog>(STORAGE_KEYS.AUDIT_LOGS).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
  saveAll: (logs: AuditLog[]) => setItem(STORAGE_KEYS.AUDIT_LOGS, logs),
  add: (log: AuditLog) => {
    const all = getAll<AuditLog>(STORAGE_KEYS.AUDIT_LOGS);
    return setItem(STORAGE_KEYS.AUDIT_LOGS, [log, ...all].slice(0, 300));
  },
};
