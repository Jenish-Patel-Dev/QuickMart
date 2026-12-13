import { STORAGE_KEYS } from './storageKeys';
import { getItem, setItem } from './storageManager';
import type { PlatformSettings } from '@/types';

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  brandName: 'QuickMart',
  tagline: 'Groceries & Daily Essentials in Minutes',
  currencyCode: 'INR',
  currencySymbol: '₹',
  taxPercent: 5,
  deliveryFee: 25,
  handlingFee: 5,
  freeDeliveryThreshold: 299,
  defaultCommissionPercent: 12,
  themeDefault: 'light',
  serviceablePincodes: [
    { pincode: '560034', area: 'Koramangala', city: 'Bengaluru', etaMinutes: 12 },
    { pincode: '560038', area: 'Indiranagar', city: 'Bengaluru', etaMinutes: 14 },
    { pincode: '400001', area: 'Fort & Colaba', city: 'Mumbai', etaMinutes: 15 },
    { pincode: '400050', area: 'Bandra West', city: 'Mumbai', etaMinutes: 11 },
    { pincode: '110001', area: 'Connaught Place', city: 'New Delhi', etaMinutes: 16 },
    { pincode: '110016', area: 'Hauz Khas', city: 'New Delhi', etaMinutes: 13 },
  ],
  rolePermissions: {
    ADMIN: [
      'manage_sellers',
      'manage_products',
      'manage_categories',
      'manage_orders',
      'manage_warehouses',
      'manage_delivery',
      'manage_coupons',
      'manage_refunds',
      'manage_commissions',
      'manage_roles',
      'manage_settings',
      'view_reports',
    ],
    SELLER: ['manage_own_products', 'manage_own_inventory', 'manage_own_orders', 'view_own_payouts'],
    WAREHOUSE: ['pick_orders', 'pack_orders', 'adjust_inventory', 'transfer_stock', 'view_expiry'],
    DELIVERY: ['toggle_availability', 'accept_tasks', 'update_delivery', 'verify_otp_demo'],
    SUPPORT: ['manage_tickets', 'lookup_customers', 'assist_refunds', 'escalate_tickets', 'live_chat'],
    BUYER: ['browse_catalog', 'manage_cart', 'place_orders', 'manage_addresses', 'request_returns'],
  },
  updatedAt: new Date().toISOString(),
};

export const settingsStorage = {
  get: (): PlatformSettings =>
    getItem<PlatformSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_PLATFORM_SETTINGS).data,
  save: (settings: PlatformSettings) => setItem(STORAGE_KEYS.SETTINGS, settings),
  getTheme: (): 'light' | 'dark' =>
    getItem<'light' | 'dark'>(STORAGE_KEYS.THEME, 'light').data,
  setTheme: (theme: 'light' | 'dark') => setItem(STORAGE_KEYS.THEME, theme),
};
