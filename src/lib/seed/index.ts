import { STORAGE_KEYS, STORAGE_VERSION } from '@/lib/storage/storageKeys';
import {
  clearAllQuickMartStorage,
  isBrowser,
  migrateLocalData,
  setItem,
} from '@/lib/storage/storageManager';
import {
  DEMO_ADDRESSES,
  DEMO_AUDIT_LOGS,
  DEMO_CATEGORIES,
  DEMO_COUPONS,
  DEMO_DELIVERY_PARTNERS,
  DEMO_INVENTORY,
  DEMO_NOTIFICATIONS,
  DEMO_ORDERS,
  DEMO_PAYMENTS,
  DEMO_PAYOUTS,
  DEMO_PRODUCTS,
  DEMO_REFUNDS,
  DEMO_REVIEWS,
  DEMO_SELLERS,
  DEMO_SETTINGS,
  DEMO_STOCK_MOVEMENTS,
  DEMO_STOCK_TRANSFERS,
  DEMO_TICKETS,
  DEMO_USERS,
  DEMO_WAREHOUSES,
} from './demoData';

export function initializeDemoData(force = false): void {
  if (!isBrowser()) return;

  const existingVersion = window.localStorage.getItem(STORAGE_KEYS.APP_VERSION);
  if (existingVersion && !force) {
    migrateLocalData();
    return;
  }

  setItem(STORAGE_KEYS.USERS, DEMO_USERS);
  setItem(STORAGE_KEYS.ADDRESSES, DEMO_ADDRESSES);
  setItem(STORAGE_KEYS.SELECTED_LOCATION, DEMO_SETTINGS.serviceablePincodes[0]);
  setItem(STORAGE_KEYS.CATEGORIES, DEMO_CATEGORIES);
  setItem(STORAGE_KEYS.PRODUCTS, DEMO_PRODUCTS);
  setItem(STORAGE_KEYS.REVIEWS, DEMO_REVIEWS);
  setItem(STORAGE_KEYS.SELLERS, DEMO_SELLERS);
  setItem(STORAGE_KEYS.PAYOUTS, DEMO_PAYOUTS);
  setItem(STORAGE_KEYS.WAREHOUSES, DEMO_WAREHOUSES);
  setItem(STORAGE_KEYS.INVENTORY, DEMO_INVENTORY);
  setItem(STORAGE_KEYS.STOCK_MOVEMENTS, DEMO_STOCK_MOVEMENTS);
  setItem(STORAGE_KEYS.STOCK_TRANSFERS, DEMO_STOCK_TRANSFERS);
  setItem(STORAGE_KEYS.COUPONS, DEMO_COUPONS);
  setItem(STORAGE_KEYS.ORDERS, DEMO_ORDERS);
  setItem(STORAGE_KEYS.PAYMENTS, DEMO_PAYMENTS);
  setItem(STORAGE_KEYS.REFUNDS, DEMO_REFUNDS);
  setItem(STORAGE_KEYS.DELIVERY_PARTNERS, DEMO_DELIVERY_PARTNERS);
  setItem(STORAGE_KEYS.SUPPORT_TICKETS, DEMO_TICKETS);
  setItem(STORAGE_KEYS.NOTIFICATIONS, DEMO_NOTIFICATIONS);
  setItem(STORAGE_KEYS.SETTINGS, DEMO_SETTINGS);
  setItem(STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS);
  setItem(STORAGE_KEYS.CART, {
    userId: 'guest',
    items: [],
    updatedAt: new Date().toISOString(),
  });
  setItem(STORAGE_KEYS.WISHLIST, {});
  window.localStorage.setItem(STORAGE_KEYS.APP_VERSION, STORAGE_VERSION);
}

export function resetDemoData(): void {
  if (!isBrowser()) return;
  clearAllQuickMartStorage(true);
  initializeDemoData(true);
}
