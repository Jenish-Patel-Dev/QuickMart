# QuickMart — Testing Report

## Summary (2026-12-12)
- **TypeScript (`npm run typecheck`):** PASS (`tsc --noEmit`, 0 errors)
- **ESLint (`npm run lint`):** PASS (`✔ No ESLint warnings or errors`)
- **Production Build (`npm run build`):** PASS (Next.js 15.5.29 — 74 static & dynamic routes generated cleanly)
- **Unit & Integration Tests (`npm run test`):** PASS (Vitest — 5/5 tests passed in `src/test/storage-and-services.test.ts`)
- **Playwright E2E Suite (`npm run test:e2e`):** PASS (3/3 E2E specs passed against running Next.js production server)

---

## Detailed Coverage

### 1. Vitest (`src/test/storage-and-services.test.ts`)
1. **Demo Seed & Corrupted JSON Recovery:** Verifies 40+ initial products load on first boot, subsequent init calls preserve user data, corrupted JSON is backed up to `quickmart_corrupted_backup_*`, and `resetDemoData()` cleanly restores defaults.
2. **Seller Ownership & Admin Approval:** Verifies unapproved seller products remain hidden from Buyer catalog, other sellers cannot edit/delete them, and Admin approval publishes them immediately.
3. **Inventory & Category Guards:** Verifies negative stock adjustments are blocked and categories with linked products cannot be deleted.
4. **Coupons & Full Order Lifecycle State Machine:** Verifies coupon validation (active vs expired), atomic cart checkout, stock reservation, rejection of invalid state transitions (`CONFIRMED -> DELIVERED`), and full valid progression across Seller → Warehouse → Delivery (with demo OTP verification).
5. **Refunds & Support Tickets:** Verifies Admin refund approval updates order payment status to `REFUNDED`, and Support ticket creation persists cleanly.

### 2. Playwright E2E (`e2e/quickmart.spec.ts`)
1. **Buyer Storefront, Cart Persistence & Checkout:** Adds item to cart on `/products`, reloads browser to verify `localStorage` persistence, opens `/cart`, completes `/checkout` demo order, and verifies `/orders/[id]` with Demo Delivery OTP.
2. **Cross-Portal Workflows & Role Isolation:** Verifies unauthenticated `/seller/dashboard` redirects to `/seller/login`, Seller submits a new product, Seller is blocked from `/admin/dashboard` (`/unauthorized`), Admin approves the new product, Buyer finds the approved product on `/products`, and Warehouse, Delivery & Support demo logins succeed.
3. **Mobile Responsiveness & Theme Persistence:** Verifies 375px viewport renders with zero horizontal overflow (`scrollWidth <= innerWidth`) and dark mode toggle persists across browser reload.
