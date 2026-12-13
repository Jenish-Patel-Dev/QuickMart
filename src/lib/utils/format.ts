import { format, formatDistanceToNow } from 'date-fns';

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function formatDateTime(iso: string | Date): string {
  try {
    return format(new Date(iso), 'dd MMM yyyy, hh:mm a');
  } catch {
    return String(iso);
  }
}

export function formatDateShort(iso: string | Date): string {
  try {
    return format(new Date(iso), 'dd MMM yyyy');
  } catch {
    return String(iso);
  }
}

export function formatRelativeTime(iso: string | Date): string {
  try {
    return formatDistanceToNow(new Date(iso), { addSuffix: true });
  } catch {
    return String(iso);
  }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function generateId(prefix = 'qm'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function exportToCsv<T extends Record<string, unknown>>(
  filename: string,
  rows: T[],
  columns?: { key: keyof T; label: string }[]
): boolean {
  if (typeof window === 'undefined' || rows.length === 0) return false;
  const cols =
    columns ??
    Object.keys(rows[0]).map((key) => ({ key: key as keyof T, label: String(key) }));

  const escapeCell = (val: unknown) => {
    const str = val === null || val === undefined ? '' : String(val);
    const sanitized = str.replace(/"/g, '""');
    return /[",\n]/.test(sanitized) ? `"${sanitized}"` : sanitized;
  };

  const header = cols.map((c) => escapeCell(c.label)).join(',');
  const body = rows.map((row) => cols.map((c) => escapeCell(row[c.key])).join(',')).join('\n');
  const csvContent = `${header}\n${body}`;

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}
