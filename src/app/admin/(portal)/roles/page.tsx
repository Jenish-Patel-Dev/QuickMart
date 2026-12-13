'use client';

import { Shield } from 'lucide-react';
import { toast } from 'sonner';
import { settingsService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuCard } from '@/components/ui';
import type { UserRole } from '@/types';

const ALL_PERMISSIONS = [
  'manage_sellers',
  'manage_products',
  'manage_categories',
  'manage_orders',
  'manage_warehouses',
  'manage_delivery',
  'manage_coupons',
  'manage_refunds',
  'manage_settings',
  'manage_own_products',
  'manage_own_orders',
  'pick_orders',
  'pack_orders',
  'accept_tasks',
  'verify_otp_demo',
  'manage_tickets',
  'assist_refunds',
  'browse_catalog',
  'place_orders',
];

const ROLES: UserRole[] = ['ADMIN', 'SELLER', 'WAREHOUSE', 'DELIVERY', 'SUPPORT', 'BUYER'];

export default function AdminRolesPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);
  void revision;

  const settings = settingsService.get();

  const toggle = (role: UserRole, perm: string) => {
    settingsService.toggleRolePermission(
      role,
      perm,
      session?.userId ?? 'usr_admin_1',
      session?.name ?? 'Admin'
    );
    refresh();
    toast.success(`Updated ${role} permission: ${perm}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Roles &amp; Permissions</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Interactive demo RBAC permission matrix persisted in localStorage.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ROLES.map((role) => {
          const activePerms = settings.rolePermissions[role] ?? [];
          return (
            <NeuCard key={role} variant="raised-sm" padding="md" className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-[var(--qm-primary)]" />
                  <h3 className="text-sm font-extrabold text-[var(--qm-text)]">{role}</h3>
                </div>
                <NeuBadge tone="primary">{activePerms.length} active</NeuBadge>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ALL_PERMISSIONS.map((perm) => {
                  const enabled = activePerms.includes(perm);
                  return (
                    <button
                      key={perm}
                      type="button"
                      onClick={() => toggle(role, perm)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-mono cursor-pointer transition-all ${
                        enabled
                          ? 'neu-btn-primary font-semibold'
                          : 'neu-inset-sm text-[var(--qm-text-muted)] opacity-70 hover:opacity-100'
                      }`}
                    >
                      {perm}
                    </button>
                  );
                })}
              </div>
            </NeuCard>
          );
        })}
      </div>
    </div>
  );
}
