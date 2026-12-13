'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, Heart, LogOut, MapPin, MessageSquare, Package, User } from 'lucide-react';
import { toast } from 'sonner';
import { usersStorage } from '@/lib/storage';
import { authService } from '@/services';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { NeuBadge, NeuButton, NeuCard, NeuInput, NeuSkeleton } from '@/components/ui';

export default function BuyerAccountPage() {
  const router = useRouter();
  const hydrated = useQuickMartStore((s) => s.hydrated);
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const user = session ? usersStorage.findById(session.userId) : undefined;
  const [name, setName] = useState(user?.name ?? session?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');

  useEffect(() => {
    const freshUser = session ? usersStorage.findById(session.userId) : undefined;
    if (freshUser) {
      setName(freshUser.name);
      setPhone(freshUser.phone);
    } else if (session) {
      setName(session.name);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, revision, session?.userId]);

  if (!hydrated) {
    return <NeuSkeleton className="h-72 w-full rounded-[24px]" />;
  }

  if (!session) {
    return (
      <div className="max-w-md mx-auto py-12">
        <NeuCard variant="elevated" padding="lg" className="text-center space-y-4">
          <div className="neu-inset mx-auto h-14 w-14 rounded-[18px] flex items-center justify-center text-[var(--qm-primary)]">
            <User className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-extrabold text-[var(--qm-text)]">Sign in to Your Account</h1>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Manage your profile, saved addresses, orders, and notifications.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/login">
              <NeuButton variant="primary">Sign In</NeuButton>
            </Link>
            <Link href="/register">
              <NeuButton variant="default">Register</NeuButton>
            </Link>
          </div>
        </NeuCard>
      </div>
    );
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Name is required');
      return;
    }
    authService.updateCurrentUserProfile(session.userId, { name, phone });
    refresh();
    toast.success('Profile updated in localStorage');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--qm-text)]">My Account</h1>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Signed in as <span className="font-mono">{session.email}</span>
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <ThemeToggle showLabel />
          <NeuButton
            variant="danger"
            size="sm"
            onClick={() => {
              authService.logout();
              refresh();
              toast.success('Signed out');
              router.push('/');
            }}
          >
            <LogOut className="h-4 w-4" /> Logout
          </NeuButton>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-7">
          <NeuCard variant="raised" padding="md" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[var(--qm-text)]">Profile Details</h2>
              <NeuBadge tone="primary">{session.role}</NeuBadge>
            </div>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <NeuInput
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <NeuInput
                label="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <NeuInput label="Email" value={session.email} disabled />
              <NeuButton type="submit" variant="primary">
                Save Profile Changes
              </NeuButton>
            </form>
          </NeuCard>
        </div>

        <div className="md:col-span-5 space-y-3">
          {[
            { href: '/orders', label: 'My Orders & Tracking', icon: <Package className="h-4 w-4" /> },
            { href: '/tickets', label: 'Support Tickets & Replies', icon: <MessageSquare className="h-4 w-4" /> },
            { href: '/addresses', label: 'Saved Delivery Addresses', icon: <MapPin className="h-4 w-4" /> },
            { href: '/wishlist', label: 'My Wishlist', icon: <Heart className="h-4 w-4" /> },
            { href: '/notifications', label: 'Notifications', icon: <Bell className="h-4 w-4" /> },
          ].map((link) => (
            <Link key={link.href} href={link.href} className="block">
              <NeuCard variant="raised-sm" padding="sm" interactive className="flex items-center gap-3">
                <div className="neu-inset-sm h-9 w-9 rounded-[12px] flex items-center justify-center text-[var(--qm-primary)]">
                  {link.icon}
                </div>
                <span className="text-sm font-bold text-[var(--qm-text)]">{link.label}</span>
              </NeuCard>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
