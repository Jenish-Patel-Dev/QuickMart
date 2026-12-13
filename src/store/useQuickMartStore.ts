import { create } from 'zustand';
import {
  addressesStorage,
  cartStorage,
  settingsStorage,
  usersStorage,
} from '@/lib/storage';
import { cartService, notificationService } from '@/services';
import type { CartState, DemoSession, SelectedLocation } from '@/types';

interface QuickMartStoreState {
  hydrated: boolean;
  revision: number;
  theme: 'light' | 'dark';
  session: DemoSession | null;
  selectedLocation: SelectedLocation | null;
  cart: CartState;
  wishlistIds: string[];
  unreadNotifications: number;

  hydrate: () => void;
  refresh: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  setSelectedLocation: (loc: SelectedLocation) => void;
}

function readSnapshot() {
  const session = usersStorage.getSession();
  const theme = settingsStorage.getTheme();
  const selectedLocation = addressesStorage.getSelectedLocation();
  const cart = cartStorage.getCart();
  const wishlistIds = cartService.getWishlist(session?.userId ?? 'guest');
  const unreadNotifications = notificationService
    .getForRoleOrUser(session?.role ?? 'BUYER', session?.userId)
    .filter((n) => !n.isRead).length;

  return {
    session,
    theme,
    selectedLocation,
    cart,
    wishlistIds,
    unreadNotifications,
  };
}

export const useQuickMartStore = create<QuickMartStoreState>((set, get) => ({
  hydrated: false,
  revision: 0,
  theme: 'light',
  session: null,
  selectedLocation: null,
  cart: { userId: 'guest', items: [], updatedAt: '' },
  wishlistIds: [],
  unreadNotifications: 0,

  hydrate: () => {
    const snap = readSnapshot();
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', snap.theme);
    }
    set((state) => ({
      ...snap,
      hydrated: true,
      revision: state.revision + 1,
    }));
  },

  refresh: () => {
    const snap = readSnapshot();
    set((state) => ({
      ...snap,
      revision: state.revision + 1,
    }));
  },

  setTheme: (theme) => {
    settingsStorage.setTheme(theme);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }
    set({ theme });
  },

  toggleTheme: () => {
    const next = get().theme === 'light' ? 'dark' : 'light';
    get().setTheme(next);
  },

  setSelectedLocation: (loc) => {
    addressesStorage.setSelectedLocation(loc);
    set({ selectedLocation: loc });
  },
}));
