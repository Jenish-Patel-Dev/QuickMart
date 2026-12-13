'use client';

import {
  BadgePercent,
  Boxes,
  CreditCard,
  FileSpreadsheet,
  FolderTree,
  LayoutDashboard,
  Package,
  RefreshCcw,
  Settings,
  Shield,
  ShoppingBag,
  Store,
  Ticket,
  Truck,
  Users,
  Warehouse,
} from 'lucide-react';
import { PortalGuard } from '@/components/shared/PortalGuard';
import { PortalShell, type PortalNavItem } from '@/components/shared/PortalShell';

const ADMIN_NAV: PortalNavItem[] = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: '/admin/sellers', label: 'Sellers', icon: <Store className="h-4 w-4" /> },
  { href: '/admin/customers', label: 'Customers', icon: <Users className="h-4 w-4" /> },
  { href: '/admin/products', label: 'Products', icon: <Package className="h-4 w-4" /> },
  { href: '/admin/categories', label: 'Categories', icon: <FolderTree className="h-4 w-4" /> },
  { href: '/admin/orders', label: 'Orders', icon: <ShoppingBag className="h-4 w-4" /> },
  { href: '/admin/inventory', label: 'Inventory', icon: <Boxes className="h-4 w-4" /> },
  { href: '/admin/warehouses', label: 'Warehouses', icon: <Warehouse className="h-4 w-4" /> },
  { href: '/admin/delivery-partners', label: 'Delivery Partners', icon: <Truck className="h-4 w-4" /> },
  { href: '/admin/coupons', label: 'Coupons', icon: <Ticket className="h-4 w-4" /> },
  { href: '/admin/payments', label: 'Payments', icon: <CreditCard className="h-4 w-4" /> },
  { href: '/admin/refunds', label: 'Refunds', icon: <RefreshCcw className="h-4 w-4" /> },
  { href: '/admin/commissions', label: 'Commissions', icon: <BadgePercent className="h-4 w-4" /> },
  { href: '/admin/reports', label: 'Reports & CSV', icon: <FileSpreadsheet className="h-4 w-4" /> },
  { href: '/admin/roles', label: 'Roles & Permissions', icon: <Shield className="h-4 w-4" /> },
  { href: '/admin/settings', label: 'Platform Settings', icon: <Settings className="h-4 w-4" /> },
];

export default function AdminPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalGuard allowedRoles={['ADMIN']} loginPath="/admin/login">
      <PortalShell
        portalTitle="Super Admin"
        role="ADMIN"
        loginPath="/admin/login"
        navItems={ADMIN_NAV}
      >
        {children}
      </PortalShell>
    </PortalGuard>
  );
}
