'use client';

import {
  BarChart3,
  Boxes,
  FileSpreadsheet,
  IndianRupee,
  LayoutDashboard,
  Package,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Wallet,
} from 'lucide-react';
import { PortalGuard } from '@/components/shared/PortalGuard';
import { PortalShell, type PortalNavItem } from '@/components/shared/PortalShell';

const SELLER_NAV: PortalNavItem[] = [
  { href: '/seller/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: '/seller/products', label: 'Products', icon: <Package className="h-4 w-4" /> },
  { href: '/seller/orders', label: 'Orders', icon: <ShoppingBag className="h-4 w-4" /> },
  { href: '/seller/inventory', label: 'Inventory', icon: <Boxes className="h-4 w-4" /> },
  { href: '/seller/pricing', label: 'Pricing & Offers', icon: <Tag className="h-4 w-4" /> },
  { href: '/seller/earnings', label: 'Earnings', icon: <IndianRupee className="h-4 w-4" /> },
  { href: '/seller/payouts', label: 'Payouts', icon: <Wallet className="h-4 w-4" /> },
  { href: '/seller/analytics', label: 'Analytics', icon: <BarChart3 className="h-4 w-4" /> },
  { href: '/seller/reports', label: 'Reports & CSV', icon: <FileSpreadsheet className="h-4 w-4" /> },
  { href: '/seller/onboarding', label: 'KYC & Approval', icon: <ShieldCheck className="h-4 w-4" /> },
  { href: '/seller/settings', label: 'Store Settings', icon: <Settings className="h-4 w-4" /> },
];

export default function SellerPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalGuard allowedRoles={['SELLER']} loginPath="/seller/login">
      <PortalShell
        portalTitle="Seller Portal"
        role="SELLER"
        loginPath="/seller/login"
        navItems={SELLER_NAV}
      >
        {children}
      </PortalShell>
    </PortalGuard>
  );
}
