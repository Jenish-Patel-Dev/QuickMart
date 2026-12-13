'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut, Menu, X, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { authService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { QuickMartLogo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { NotificationBell } from './NotificationBell';
import { NeuButton } from '@/components/ui';
import type { UserRole } from '@/types';

export interface PortalNavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

export function PortalShell({
  portalTitle,
  role,
  loginPath,
  navItems,
  children,
}: {
  portalTitle: string;
  role: UserRole;
  loginPath: string;
  navItems: PortalNavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const session = useQuickMartStore((s) => s.session);
  const refresh = useQuickMartStore((s) => s.refresh);

  const handleLogout = () => {
    authService.logout();
    refresh();
    router.push(loginPath);
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav className="space-y-1.5" aria-label={`${portalTitle} navigation`}>
      {navItems.map((item) => {
        const active =
          pathname === item.href ||
          (item.href !== `/${role.toLowerCase()}/dashboard` &&
            pathname.startsWith(item.href + '/'));
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              'flex items-center gap-3 px-3.5 py-2.5 rounded-[14px] text-sm font-semibold transition-all duration-150',
              active
                ? 'neu-inset-sm text-[var(--qm-primary)]'
                : 'text-[var(--qm-text-muted)] hover:text-[var(--qm-text)] hover:bg-[var(--qm-surface-inset)]/50'
            )}
          >
            <span className="shrink-0">{item.icon}</span>
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[var(--qm-bg)] text-[var(--qm-text)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-68 shrink-0 p-4 border-r border-[var(--qm-border-subtle)]">
        <div className="neu-raised rounded-[24px] p-4 flex flex-col h-full">
          <div className="pb-4 mb-4 border-b border-[var(--qm-border-subtle)]">
            <QuickMartLogo href={navItems[0]?.href ?? '/'} subtitle={portalTitle} />
          </div>

          <div className="flex-1 overflow-y-auto pr-1">{renderNavLinks()}</div>

          <div className="pt-4 mt-4 border-t border-[var(--qm-border-subtle)] space-y-2.5">
            <Link
              href="/"
              className="flex items-center justify-between px-3 py-2 rounded-[12px] text-xs font-semibold text-[var(--qm-text-muted)] hover:text-[var(--qm-primary)] neu-inset-sm"
            >
              <span>Buyer Storefront</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <NeuButton variant="ghost" size="sm" onClick={handleLogout} className="w-full justify-start text-[var(--qm-danger)]">
              <LogOut className="h-4 w-4" /> Sign Out
            </NeuButton>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-slate-950/45 backdrop-blur-xs"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="neu-raised-lg w-72 h-full p-4 flex flex-col rounded-r-[24px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[var(--qm-border-subtle)]">
              <QuickMartLogo href={navItems[0]?.href ?? '/'} subtitle={portalTitle} />
              <NeuButton size="icon" variant="ghost" onClick={() => setMobileOpen(false)}>
                <X className="h-4 w-4" />
              </NeuButton>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderNavLinks(() => setMobileOpen(false))}
            </div>
            <div className="pt-4 border-t border-[var(--qm-border-subtle)] space-y-2">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between px-3 py-2 rounded-[12px] text-xs font-semibold text-[var(--qm-text-muted)] neu-inset-sm"
              >
                <span>Buyer Storefront</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <NeuButton variant="danger" size="sm" onClick={handleLogout} className="w-full">
                <LogOut className="h-4 w-4" /> Sign Out
              </NeuButton>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 px-4 sm:px-6 py-3.5 bg-[var(--qm-bg)]/85 backdrop-blur-md border-b border-[var(--qm-border-subtle)]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <NeuButton
                size="icon"
                variant="default"
                className="lg:hidden shrink-0"
                aria-label="Open portal menu"
                onClick={() => setMobileOpen(true)}
              >
                <Menu className="h-4 w-4" />
              </NeuButton>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--qm-primary)]">
                  {portalTitle}
                </p>
                <h1 className="text-sm sm:text-base font-bold text-[var(--qm-text)] truncate">
                  {navItems.find(
                    (i) => pathname === i.href || pathname.startsWith(i.href + '/')
                  )?.label ?? portalTitle}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <ThemeToggle />
              <NotificationBell roleOverride={role} />
              <div className="hidden sm:flex items-center gap-2.5 neu-raised-sm rounded-[14px] px-3 py-1.5">
                <div className="h-7 w-7 rounded-[10px] neu-inset-sm flex items-center justify-center text-xs font-bold text-[var(--qm-primary)]">
                  {session?.name?.slice(0, 2).toUpperCase() ?? role.slice(0, 2)}
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-bold text-[var(--qm-text)]">{session?.name ?? role}</p>
                  <p className="text-[10px] text-[var(--qm-text-muted)]">{session?.role}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
