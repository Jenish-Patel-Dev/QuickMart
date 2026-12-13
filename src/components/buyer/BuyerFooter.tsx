import Link from 'next/link';
import { QuickMartLogo } from '@/components/shared/Logo';

export function BuyerFooter() {
  return (
    <footer className="mt-16 pb-20 md:pb-10 border-t border-[var(--qm-border-subtle)] bg-[var(--qm-surface)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <QuickMartLogo href="/" subtitle="Quick Commerce" />
          <p className="text-xs text-[var(--qm-text-muted)] leading-relaxed">
            Multi-vendor hyperlocal grocery & daily essentials platform built with a Premium
            Neumorphism design system and unified browser <code>localStorage</code> persistence.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[var(--qm-text)] mb-3">
            Shop & Account
          </h4>
          <ul className="space-y-2 text-xs text-[var(--qm-text-muted)]">
            <li><Link href="/products" className="hover:text-[var(--qm-primary)]">All Products</Link></li>
            <li><Link href="/cart" className="hover:text-[var(--qm-primary)]">Shopping Cart</Link></li>
            <li><Link href="/wishlist" className="hover:text-[var(--qm-primary)]">Wishlist</Link></li>
            <li><Link href="/orders" className="hover:text-[var(--qm-primary)]">My Orders</Link></li>
            <li><Link href="/addresses" className="hover:text-[var(--qm-primary)]">Saved Addresses</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[var(--qm-text)] mb-3">
            Operations Portals
          </h4>
          <ul className="space-y-2 text-xs text-[var(--qm-text-muted)]">
            <li><Link href="/seller" className="hover:text-[var(--qm-primary)]">Seller / Vendor Portal (/seller)</Link></li>
            <li><Link href="/admin" className="hover:text-[var(--qm-primary)]">Super Admin Panel (/admin)</Link></li>
            <li><Link href="/warehouse" className="hover:text-[var(--qm-primary)]">Warehouse Dark Store (/warehouse)</Link></li>
            <li><Link href="/delivery" className="hover:text-[var(--qm-primary)]">Delivery Partner (/delivery)</Link></li>
            <li><Link href="/support" className="hover:text-[var(--qm-primary)]">Customer Support (/support)</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[var(--qm-text)] mb-3">
            Demo Disclaimer
          </h4>
          <p className="text-xs text-[var(--qm-text-muted)] leading-relaxed">
            All payments, OTP verifications, delivery ETAs, and role logins are simulated locally
            in browser <code>localStorage</code> with no external database.
          </p>
        </div>
      </div>
    </footer>
  );
}
