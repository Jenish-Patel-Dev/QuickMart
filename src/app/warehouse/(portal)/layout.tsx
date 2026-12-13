'use client';

import {
  ArrowLeftRight,
  Boxes,
  CalendarClock,
  ClipboardCheck,
  FileSpreadsheet,
  LayoutDashboard,
  PackageOpen,
  ShoppingBag,
} from 'lucide-react';
import { PortalGuard } from '@/components/shared/PortalGuard';
import { PortalShell, type PortalNavItem } from '@/components/shared/PortalShell';

const WAREHOUSE_NAV: PortalNavItem[] = [
  { href: '/warehouse/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: '/warehouse/orders', label: 'Incoming Orders', icon: <ShoppingBag className="h-4 w-4" /> },
  { href: '/warehouse/picking', label: 'Picking Queue', icon: <ClipboardCheck className="h-4 w-4" /> },
  { href: '/warehouse/packing', label: 'Packing & Dispatch', icon: <PackageOpen className="h-4 w-4" /> },
  { href: '/warehouse/inventory', label: 'Stock & Adjustments', icon: <Boxes className="h-4 w-4" /> },
  { href: '/warehouse/transfers', label: 'Stock Transfers', icon: <ArrowLeftRight className="h-4 w-4" /> },
  { href: '/warehouse/expiry', label: 'Expiry Tracking', icon: <CalendarClock className="h-4 w-4" /> },
  { href: '/warehouse/reports', label: 'Reports & CSV', icon: <FileSpreadsheet className="h-4 w-4" /> },
];

export default function WarehousePortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalGuard allowedRoles={['WAREHOUSE']} loginPath="/warehouse/login">
      <PortalShell
        portalTitle="Dark Store Ops"
        role="WAREHOUSE"
        loginPath="/warehouse/login"
        navItems={WAREHOUSE_NAV}
      >
        {children}
      </PortalShell>
    </PortalGuard>
  );
}
