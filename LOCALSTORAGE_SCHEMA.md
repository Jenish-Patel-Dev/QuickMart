# QuickMart — LocalStorage Schema & Persistence Architecture

QuickMart operates **100% client-side with zero database**. All persistent state is managed by `src/lib/storage/storageManager.ts` and domain-specific storage modules under `src/lib/storage/`.

---

## 1. Storage Keys

| Key | Module | Data Type |
|---|---|---|
| `quickmart_app_version` | `storageManager.ts` | `string` (schema version, e.g. `"1.0.0"`) |
| `quickmart_theme` | `settings.storage.ts` | `'light' \| 'dark'` |
| `quickmart_users` | `users.storage.ts` | `User[]` |
| `quickmart_current_session` | `users.storage.ts` | `DemoSession \| null` |
| `quickmart_addresses` | `addresses.storage.ts` | `Address[]` |
| `quickmart_selected_location` | `addresses.storage.ts` | `{ pincode: string; area: string; city: string; etaMinutes: number } \| null` |
| `quickmart_categories` | `categories.storage.ts` | `Category[]` |
| `quickmart_products` | `products.storage.ts` | `Product[]` |
| `quickmart_reviews` | `reviews.storage.ts` | `ProductReview[]` |
| `quickmart_sellers` | `sellers.storage.ts` | `Seller[]` |
| `quickmart_payouts` | `sellers.storage.ts` | `SellerPayout[]` |
| `quickmart_warehouses` | `warehouse.storage.ts` | `Warehouse[]` |
| `quickmart_inventory` | `inventory.storage.ts` | `InventoryRecord[]` |
| `quickmart_stock_movements` | `inventory.storage.ts` | `StockMovement[]` |
| `quickmart_stock_transfers` | `warehouse.storage.ts` | `StockTransfer[]` |
| `quickmart_cart` | `cart.storage.ts` | `CartState` |
| `quickmart_wishlist` | `cart.storage.ts` | `Record<string, string[]>` (keyed by `userId` or `'guest'`) |
| `quickmart_coupons` | `coupons.storage.ts` | `Coupon[]` |
| `quickmart_orders` | `orders.storage.ts` | `Order[]` |
| `quickmart_payments` | `payments.storage.ts` | `PaymentTransaction[]` |
| `quickmart_refunds` | `payments.storage.ts` | `RefundRequest[]` |
| `quickmart_delivery_partners` | `delivery.storage.ts` | `DeliveryPartner[]` |
| `quickmart_support_tickets` | `support.storage.ts` | `SupportTicket[]` |
| `quickmart_notifications` | `notifications.storage.ts` | `AppNotification[]` |
| `quickmart_settings` | `settings.storage.ts` | `PlatformSettings` |
| `quickmart_audit_logs` | `audit.storage.ts` | `AuditLog[]` |

---

## 2. Core Storage API (`src/lib/storage/storageManager.ts`)

- `isBrowser(): boolean` — Guards against SSR `window` / `localStorage` access.
- `getItem<T>(key: string, fallback: T): StorageResult<T>` — Safely parses JSON and reports corruption without silently wiping data.
- `setItem<T>(key: string, value: T): StorageResult<void>` — Catches `QuotaExceededError` or disabled storage and surfaces structured errors to UI toasts.
- `removeItem(key: string): void`
- `clearItem(key: string): void`
- `getAll<T>(key: string): T[]`
- `updateById<T extends { id: string }>(key: string, id: string, updater: (item: T) => T): T | null`
- `deleteById<T extends { id: string }>(key: string, id: string): boolean`
- `generateId(prefix?: string): string` — Uses `crypto.randomUUID()` with safe fallback.
- `initializeDemoData(force?: boolean): void` — Seeds realistic demo dataset ONLY if `quickmart_app_version` is absent (or `force === true` via confirmed Admin reset).
- `resetDemoData(): void` — Clears `quickmart_*` keys and re-seeds demo data (triggered only after explicit Admin confirmation).
- `migrateLocalData(): void` — Handles version upgrades without losing existing user-created orders/products.

---

## 3. Cross-Tab & Hydration Synchronization

- Initial mount in `StoreProvider` waits for `useEffect` client hydration before reading `localStorage`, rendering a clean Neumorphic skeleton state briefly if needed to prevent hydration mismatch.
- `window.addEventListener('storage', ...)` listens for changes in other browser tabs and refreshes Zustand store state automatically.
- Every service mutation updates `localStorage` first, verifies persistence success, and syncs the Zustand store so all mounted components reflect changes immediately.

---

## 4. Safety & Error Handling

1. **Corrupted JSON:** Returns fallback with an error flag and preserves raw corrupted key under `quickmart_corrupted_backup_<key>` before user-approved recovery, rather than silently deleting data.
2. **Quota Exceeded:** Catches `DOMException` (`QuotaExceededError`) and notifies the user cleanly via toast.
3. **Demo Data Integrity:** Seeding runs once on first boot (`!localStorage.getItem('quickmart_app_version')`). Page reloads never overwrite user modifications.
