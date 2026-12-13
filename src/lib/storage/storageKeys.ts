export const STORAGE_VERSION = '1.1.0';

export const STORAGE_KEYS = {
  APP_VERSION: 'quickmart_app_version',
  THEME: 'quickmart_theme',
  USERS: 'quickmart_users',
  CURRENT_SESSION: 'quickmart_current_session',
  ADDRESSES: 'quickmart_addresses',
  SELECTED_LOCATION: 'quickmart_selected_location',
  CATEGORIES: 'quickmart_categories',
  PRODUCTS: 'quickmart_products',
  REVIEWS: 'quickmart_reviews',
  SELLERS: 'quickmart_sellers',
  PAYOUTS: 'quickmart_payouts',
  WAREHOUSES: 'quickmart_warehouses',
  INVENTORY: 'quickmart_inventory',
  STOCK_MOVEMENTS: 'quickmart_stock_movements',
  STOCK_TRANSFERS: 'quickmart_stock_transfers',
  CART: 'quickmart_cart',
  WISHLIST: 'quickmart_wishlist',
  COUPONS: 'quickmart_coupons',
  ORDERS: 'quickmart_orders',
  PAYMENTS: 'quickmart_payments',
  REFUNDS: 'quickmart_refunds',
  DELIVERY_PARTNERS: 'quickmart_delivery_partners',
  SUPPORT_TICKETS: 'quickmart_support_tickets',
  NOTIFICATIONS: 'quickmart_notifications',
  SETTINGS: 'quickmart_settings',
  AUDIT_LOGS: 'quickmart_audit_logs',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];
