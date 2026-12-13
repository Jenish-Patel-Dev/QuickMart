'use client';

import {
  Bike,
  ClipboardList,
  History,
  IndianRupee,
  LayoutDashboard,
  User,
} from 'lucide-react';
import { PortalGuard } from '@/components/shared/PortalGuard';
import { PortalShell, type PortalNavItem } from '@/components/shared/PortalShell';

const DELIVERY_NAV: PortalNavItem[] = [
  { href: '/delivery/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: '/delivery/tasks', label: 'Delivery Tasks', icon: <ClipboardList className="h-4 w-4" /> },
  { href: '/delivery/active-order', label: 'Active Order', icon: <Bike className="h-4 w-4" /> },
  { href: '/delivery/history', label: 'History', icon: <History className="h-4 w-4" /> },
  { href: '/delivery/earnings', label: 'Earnings', icon: <IndianRupee className="h-4 w-4" /> },
  { href: '/delivery/profile', label: 'Rider Profile', icon: <User className="h-4 w-4" /> },
];

export default function DeliveryPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalGuard allowedRoles={['DELIVERY']} loginPath="/delivery/login">
      <PortalShell
        portalTitle="Delivery Partner"
        role="DELIVERY"
        loginPath="/delivery/login"
        navItems={DELIVERY_NAV}
      >
        {children}
      </PortalShell>
    </PortalGuard>
  );
}
