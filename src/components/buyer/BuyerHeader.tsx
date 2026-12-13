'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronDown,
  Heart,
  Home,
  LayoutGrid,
  MapPin,
  Package,
  Search,
  ShoppingCart,
  User,
} from 'lucide-react';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { QuickMartLogo } from '@/components/shared/Logo';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { NotificationBell } from '@/components/shared/NotificationBell';
import { NeuButton } from '@/components/ui';
import { LocationModal } from './LocationModal';
import { CartDrawer } from './CartDrawer';

export function BuyerHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState('');
  const [locOpen, setLocOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const session = useQuickMartStore((s) => s.session);
  const selectedLocation = useQuickMartStore((s) => s.selectedLocation);
  const cart = useQuickMartStore((s) => s.cart);
  const wishlistIds = useQuickMartStore((s) => s.wishlistIds);

  const cartCount = cart.items.reduce((s, i) => s + i.quantity, 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[var(--qm-bg)]/90 backdrop-blur-md border-b border-[var(--qm-border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 sm:gap-5">
            <QuickMartLogo href="/" />

            <button
              type="button"
              onClick={() => setLocOpen(true)}
              className="neu-raised-sm rounded-[14px] px-3 py-1.5 flex items-center gap-2 text-left cursor-pointer hover:-translate-y-0.5 transition-transform max-w-[200px] sm:max-w-[240px]"
            >
              <MapPin className="h-4 w-4 text-[var(--qm-primary)] shrink-0" />
              <div className="min-w-0 leading-tight">
                <p className="text-[11px] font-extrabold text-[var(--qm-primary)] flex items-center gap-1">
                  {selectedLocation ? `${selectedLocation.etaMinutes} mins` : 'Select Zone'}
                  <ChevronDown className="h-3 w-3" />
                </p>
                <p className="text-xs font-semibold text-[var(--qm-text)] truncate">
                  {selectedLocation
                    ? `${selectedLocation.area}, ${selectedLocation.city}`
                    : 'Choose delivery area'}
                </p>
              </div>
            </button>
          </div>

          {/* Search Bar (Desktop) */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-2">
            <div className="relative w-full">
              <Search className="h-4 w-4 text-[var(--qm-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search apples, milk, coffee, snacks..."
                className="neu-input w-full h-10 rounded-[14px] pl-10 pr-20 text-sm text-[var(--qm-text)] placeholder:text-[var(--qm-text-muted)]/60"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 px-3 rounded-[10px] text-xs font-bold text-[var(--qm-primary)] hover:bg-[var(--qm-surface)] cursor-pointer"
              >
                Search
              </button>
            </div>
          </form>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <ThemeToggle />

            <Link href="/wishlist" aria-label="Wishlist">
              <NeuButton size="icon" variant="default" className="relative hidden sm:inline-flex">
                <Heart className="h-4 w-4" />
                {wishlistIds.length > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {wishlistIds.length}
                  </span>
                )}
              </NeuButton>
            </Link>

            {session && <NotificationBell roleOverride="BUYER" />}

            <Link href={session ? '/account' : '/login'}>
              <NeuButton size="sm" variant="default" className="hidden sm:inline-flex">
                <User className="h-4 w-4" />
                <span className="max-w-[90px] truncate">
                  {session ? session.name.split(' ')[0] : 'Login'}
                </span>
              </NeuButton>
            </Link>

            <NeuButton
              variant="primary"
              size="sm"
              onClick={() => setCartOpen(true)}
              aria-label="Open shopping cart"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>Cart</span>
              {cartCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-white/20 text-[11px] font-extrabold">
                  {cartCount}
                </span>
              )}
            </NeuButton>
          </div>

          {/* Mobile Search */}
          <form onSubmit={handleSearch} className="w-full md:hidden">
            <div className="relative w-full">
              <Search className="h-4 w-4 text-[var(--qm-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search groceries & essentials..."
                className="neu-input w-full h-10 rounded-[14px] pl-10 pr-4 text-sm text-[var(--qm-text)]"
              />
            </div>
          </form>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--qm-surface-elevated)]/95 backdrop-blur-md border-t border-[var(--qm-border-subtle)] px-2 py-1.5 flex items-center justify-around"
      >
        {[
          { href: '/', label: 'Home', icon: <Home className="h-4 w-4" /> },
          { href: '/products', label: 'Shop', icon: <LayoutGrid className="h-4 w-4" /> },
          { href: '/orders', label: 'Orders', icon: <Package className="h-4 w-4" /> },
          { href: '/wishlist', label: 'Saved', icon: <Heart className="h-4 w-4" /> },
          { href: session ? '/account' : '/login', label: session ? 'Account' : 'Login', icon: <User className="h-4 w-4" /> },
        ].map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-[12px] text-[10px] font-bold ${
                active ? 'text-[var(--qm-primary)] neu-inset-sm' : 'text-[var(--qm-text-muted)]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <LocationModal open={locOpen} onClose={() => setLocOpen(false)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
