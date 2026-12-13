'use client';

import {
  Headphones,
  LayoutDashboard,
  MessageSquare,
  RefreshCcw,
  ShoppingBag,
  Ticket,
  Users,
} from 'lucide-react';
import { PortalGuard } from '@/components/shared/PortalGuard';
import { PortalShell, type PortalNavItem } from '@/components/shared/PortalShell';

const SUPPORT_NAV: PortalNavItem[] = [
  { href: '/support/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: '/support/tickets', label: 'Tickets', icon: <Ticket className="h-4 w-4" /> },
  { href: '/support/customers', label: 'Customer Lookup', icon: <Users className="h-4 w-4" /> },
  { href: '/support/orders', label: 'Order Lookup', icon: <ShoppingBag className="h-4 w-4" /> },
  { href: '/support/refunds', label: 'Refund Assistance', icon: <RefreshCcw className="h-4 w-4" /> },
  { href: '/support/chat', label: 'Live Chat Demo', icon: <MessageSquare className="h-4 w-4" /> },
];

export default function SupportPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalGuard allowedRoles={['SUPPORT']} loginPath="/support/login">
      <PortalShell
        portalTitle="Customer Support"
        role="SUPPORT"
        loginPath="/support/login"
        navItems={SUPPORT_NAV}
      >
        <div className="mb-4 flex items-center gap-2 text-xs text-[var(--qm-text-muted)]">
          <Headphones className="h-3.5 w-3.5 text-[var(--qm-primary)]" />
          <span>Support actions sync directly with Buyer notifications &amp; Admin refund records.</span>
        </div>
        {children}
      </PortalShell>
    </PortalGuard>
  );
}
