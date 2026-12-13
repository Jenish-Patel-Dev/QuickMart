import { resetDemoData } from '@/lib/seed';
import { settingsStorage } from '@/lib/storage';
import { notificationService } from './notification.service';
import type { PlatformSettings, UserRole } from '@/types';

export const settingsService = {
  get(): PlatformSettings {
    return settingsStorage.get();
  },

  update(
    patch: Partial<PlatformSettings>,
    adminId: string,
    adminName: string
  ): PlatformSettings {
    const current = settingsStorage.get();
    const next: PlatformSettings = {
      ...current,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    settingsStorage.save(next);
    notificationService.logAudit({
      actorId: adminId,
      actorName: adminName,
      actorRole: 'ADMIN',
      action: 'UPDATE_PLATFORM_SETTINGS',
      entityType: 'SETTINGS',
      entityId: 'global',
      details: 'Updated platform configuration settings.',
    });
    return next;
  },

  toggleRolePermission(
    role: UserRole,
    permission: string,
    adminId: string,
    adminName: string
  ): PlatformSettings {
    const current = settingsStorage.get();
    const existing = current.rolePermissions[role] ?? [];
    const has = existing.includes(permission);
    const updatedList = has
      ? existing.filter((p) => p !== permission)
      : [...existing, permission];
    const next: PlatformSettings = {
      ...current,
      rolePermissions: {
        ...current.rolePermissions,
        [role]: updatedList,
      },
      updatedAt: new Date().toISOString(),
    };
    settingsStorage.save(next);
    notificationService.logAudit({
      actorId: adminId,
      actorName: adminName,
      actorRole: 'ADMIN',
      action: 'UPDATE_ROLE_PERMISSION',
      entityType: 'ROLE',
      entityId: role,
      details: `${has ? 'Revoked' : 'Granted'} "${permission}" for ${role}`,
    });
    return next;
  },

  resetAllDemoData(): void {
    resetDemoData();
  },
};
