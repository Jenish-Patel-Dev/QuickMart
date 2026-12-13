import { STORAGE_KEYS, STORAGE_VERSION } from './storageKeys';
import { generateId as createId } from '@/lib/utils/format';

export interface StorageResult<T> {
  ok: boolean;
  data: T;
  error?: string;
}

export type StorageErrorListener = (message: string) => void;

const errorListeners = new Set<StorageErrorListener>();

export function subscribeStorageErrors(listener: StorageErrorListener): () => void {
  errorListeners.add(listener);
  return () => errorListeners.delete(listener);
}

function notifyStorageError(message: string) {
  errorListeners.forEach((fn) => {
    try {
      fn(message);
    } catch {
      // ignore listener errors
    }
  });
}

export function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function generateId(prefix = 'qm'): string {
  return createId(prefix);
}

export function getItem<T>(key: string, fallback: T): StorageResult<T> {
  if (!isBrowser()) {
    return { ok: true, data: fallback };
  }

  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null || raw === '') {
      return { ok: true, data: fallback };
    }
    const parsed = JSON.parse(raw) as T;
    return { ok: true, data: parsed };
  } catch (err) {
    // Preserve corrupted payload under a backup key so user data is never silently discarded
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) {
        window.localStorage.setItem(`quickmart_corrupted_backup_${key}`, raw);
      }
    } catch {
      // ignore backup failure
    }
    const msg = `Storage read error for "${key}": ${err instanceof Error ? err.message : 'Invalid JSON'}`;
    notifyStorageError(msg);
    return { ok: false, data: fallback, error: msg };
  }
}

export function setItem<T>(key: string, value: T): StorageResult<void> {
  if (!isBrowser()) {
    return { ok: true, data: undefined };
  }

  try {
    const serialized = JSON.stringify(value);
    window.localStorage.setItem(key, serialized);
    return { ok: true, data: undefined };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014);
    const msg = isQuota
      ? 'Browser storage quota exceeded. Please clear space or reset old demo logs.'
      : `Failed to persist "${key}": ${err instanceof Error ? err.message : 'Storage unavailable'}`;
    notifyStorageError(msg);
    return { ok: false, data: undefined, error: msg };
  }
}

export function removeItem(key: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export function clearItem(key: string): void {
  removeItem(key);
}

export function getAll<T>(key: string): T[] {
  const res = getItem<T[]>(key, []);
  return Array.isArray(res.data) ? res.data : [];
}

export function updateById<T extends { id: string }>(
  key: string,
  id: string,
  updater: (item: T) => T
): T | null {
  const list = getAll<T>(key);
  const idx = list.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  const updated = updater(list[idx]);
  const next = [...list];
  next[idx] = updated;
  const res = setItem(key, next);
  return res.ok ? updated : null;
}

export function deleteById<T extends { id: string }>(key: string, id: string): boolean {
  const list = getAll<T>(key);
  const filtered = list.filter((item) => item.id !== id);
  if (filtered.length === list.length) return false;
  const res = setItem(key, filtered);
  return res.ok;
}

export function upsertById<T extends { id: string }>(key: string, item: T): boolean {
  const list = getAll<T>(key);
  const idx = list.findIndex((x) => x.id === item.id);
  const next = idx === -1 ? [item, ...list] : list.map((x, i) => (i === idx ? item : x));
  return setItem(key, next).ok;
}

export function clearAllQuickMartStorage(preserveTheme = true): void {
  if (!isBrowser()) return;
  const theme = preserveTheme ? window.localStorage.getItem(STORAGE_KEYS.THEME) : null;
  Object.values(STORAGE_KEYS).forEach((k) => {
    window.localStorage.removeItem(k);
  });
  if (theme) {
    window.localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }
}

export function migrateLocalData(): void {
  if (!isBrowser()) return;
  const currentVersion = window.localStorage.getItem(STORAGE_KEYS.APP_VERSION);
  if (!currentVersion) return;

  if (currentVersion !== STORAGE_VERSION) {
    // Future schema migrations preserve existing user records while bumping version
    window.localStorage.setItem(STORAGE_KEYS.APP_VERSION, STORAGE_VERSION);
  }
}

export function getStorageUsageSummary(): { keysCount: number; bytesApprox: number } {
  if (!isBrowser()) return { keysCount: 0, bytesApprox: 0 };
  let keysCount = 0;
  let bytesApprox = 0;
  Object.values(STORAGE_KEYS).forEach((key) => {
    const val = window.localStorage.getItem(key);
    if (val !== null) {
      keysCount += 1;
      bytesApprox += (key.length + val.length) * 2;
    }
  });
  return { keysCount, bytesApprox };
}
