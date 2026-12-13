# QuickMart — Complete Data Flow Audit

**Audit Date:** 2026-12-12  
**Scope:** All 6 role portals (`Buyer`, `Seller`, `Admin`, `Delivery`, `Warehouse`, `Support`), storage layer (`src/lib/storage/`), services (`src/services/`), state store (`src/store/`), and UI pages (`src/app/`).

---

## Executive Summary

QuickMart already uses a single `localStorage` prefix (`quickmart_*`) and a shared Zustand store (`useQuickMartStore`) rather than six completely isolated databases. However, a deep code audit uncovered **13 concrete data-flow, inventory-accounting, multi-seller scoping, and UI-sync defects** that cause portals to fall out of sync or miscalculate stock/financials.

---

## Audit Findings

### `DF-001` — Missing `onHandQuantity` & Uncommitted `reservedQuantity` on Order Fulfillment
- **Severity:** Critical
- **Affected Portals:** Buyer, Seller, Warehouse, Admin
- **Root Cause:** `InventoryRecord` in `src/types/warehouse.types.ts` only tracks `availableQuantity` and `reservedQuantity`, without `onHandQuantity` (`available = onHand - reserved`). When an order is placed (`inventoryService.reserveForOrder`), `reservedQuantity` increases, but Warehouse dispatch (`completePackingAndReady`) and Delivery completion (`completeDeliveryWithOtp`) never commit the reservation into `ORDER_FULFILLED` / `STOCK_OUT`. Consequently `reservedQuantity` remains stuck > 0 forever, and repeated release calls in `releaseOrderReservation` could inflate `availableQuantity`.
- **Files:** `src/types/warehouse.types.ts`, `src/lib/seed/demoData.ts`, `src/services/inventory.service.ts`, `src/services/warehouse.service.ts`, `src/services/order.service.ts`
- **Fix:** Add `onHandQuantity` to `InventoryRecord`, enforce `availableQuantity = onHandQuantity - reservedQuantity`, add `orderId` + idempotency checks to `StockMovement`, commit reservation once on fulfillment (`READY_FOR_PICKUP` / `DELIVERED`), and add controlled `restockReturn` on accepted returns.
- **Verification:** Vitest + E2E stock lifecycle test (10 units -> buy 3 -> 7 available / 3 reserved / 10 on-hand -> fulfill -> 7 available / 0 reserved / 7 on-hand; duplicate call is a no-op).

### `DF-002` — Product Deletion Breaks Historical Order References & Lacks Archival + Admin Edit UI
- **Severity:** High
- **Affected Portals:** Admin, Seller, Buyer
- **Root Cause:** `productService.deleteProduct` hard-deletes products from `quickmart_products` even when orders reference them. Additionally, `/admin/products` provides approve/reject/hide/delete actions, but lacks an Edit modal to update canonical product fields (name, price, MRP, category, stock).
- **Files:** `src/types/catalog.types.ts`, `src/services/product.service.ts`, `src/app/admin/(portal)/products/page.tsx`
- **Fix:** Support `isArchived` & `status` (`DRAFT`, `PENDING_APPROVAL`, `APPROVED`, `REJECTED`, `ACTIVE`, `INACTIVE`, `OUT_OF_STOCK`, `ARCHIVED`). When orders reference a product, `deleteProduct` archives it (`isArchived: true, isPublished: false`) instead of deleting, preserving historical order snapshots. Add canonical Edit Product modal to `/admin/products`.
- **Verification:** Delete product with existing order -> archived & hidden from Buyer/Seller active catalog, while historical order item retains full details; Admin edits price -> Buyer & Seller immediately reflect new price.

### `DF-003` — Seller Product Stock Edit Bypasses Inventory Ledger & Multi-Warehouse Sync
- **Severity:** High
- **Affected Portals:** Seller, Warehouse, Admin, Buyer
- **Root Cause:** `productService.updateProduct` overwrote `invRecords[0].availableQuantity` directly without updating `onHandQuantity`, without logging a `STOCK_ADJUSTMENT` movement, and without recomputing `product.stock` from all warehouse records.
- **Files:** `src/services/product.service.ts`, `src/services/inventory.service.ts`
- **Fix:** Route product stock edits through `inventoryService.setWarehouseAvailableStock(...)`, maintaining `onHand = available + reserved`, recording `STOCK_ADJUSTMENT`, and deriving `product.stock` across all warehouses.

### `DF-004` — Multi-Seller Parent Order Lacks Seller Fulfillment Grouping & Scoped Notifications
- **Severity:** High
- **Affected Portals:** Seller, Buyer, Admin, Warehouse
- **Root Cause:** `Order` has `sellerIds: string[]`, and Seller order actions (`src/app/seller/(portal)/orders/page.tsx`) transition the single parent `order.status` directly. In a multi-seller order, Seller A accepting marks Seller B's items accepted too, and `checkoutService.placeOrder` emits a blanket `recipientRole: 'SELLER'` notification instead of targeting only the sellers whose items are in the order.
- **Files:** `src/types/order.types.ts`, `src/services/checkout.service.ts`, `src/services/order.service.ts`, `src/app/seller/(portal)/orders/page.tsx`
- **Fix:** Add `sellerFulfillments: Record<string, SellerFulfillmentGroup>` on `Order`. Add `orderService.updateSellerFulfillment(orderId, sellerId, nextAction, actor)` enforcing seller ownership inside the service and deriving parent `order.status` consistently. Send seller notifications specifically to each involved seller's `userId`.

### `DF-005` — Cart & Checkout Missing Canonical Availability, Publication & Price Revalidation
- **Severity:** High
- **Affected Portals:** Buyer, Checkout
- **Root Cause:** `cartService.getDetailedItems()` and `checkoutService.placeOrder()` do not revalidate whether a cart item was later unpublished, archived, rejected, seller-suspended, or reduced in stock below cart quantity, nor notify the buyer if price/stock changed since adding.
- **Files:** `src/services/cart.service.ts`, `src/services/checkout.service.ts`, `src/app/(buyer)/cart/page.tsx`, `src/app/(buyer)/checkout/page.tsx`
- **Fix:** Add `cartService.validateCart()` checking canonical product & seller status + available stock + current price, surfacing clear notices and blocking checkout on invalid items.

### `DF-006` — Hardcoded Fallback Phone & Sequential Order/Ticket Number Collision Risk
- **Severity:** Medium
- **Affected Portals:** Buyer Checkout, Support
- **Root Cause:** `src/app/(buyer)/checkout/page.tsx` hardcodes `customerPhone: '+91 98765 43210'`. `checkoutService` and `supportService` compute sequential numbers using `.length`, which can collide if records are removed. Also `supportService.createTicket` hardcodes `assignedToName: 'Divya Iyer'` instead of querying `usersStorage`.
- **Files:** `src/app/(buyer)/checkout/page.tsx`, `src/services/checkout.service.ts`, `src/services/support.service.ts`
- **Fix:** Resolve customer phone from `usersStorage` / selected `Address`; generate monotonic sequence numbers using `max(existing) + 1`; look up support agents dynamically from `usersStorage`.

### `DF-007` — Seller Financial Summary & Analytics Calculation Inconsistencies
- **Severity:** High
- **Affected Portals:** Seller, Admin
- **Root Cause:** `sellerService.getFinancialSummary` did not deduct processed goodwill/return refunds from `netEarnings`, while `analyticsService.getSellerMetrics` ignored partial/goodwill refunds, and `analyticsService.getTopSellingProducts` failed to exclude `REFUNDED` orders.
- **Files:** `src/services/seller.service.ts`, `src/services/analytics.service.ts`, `src/services/payment.service.ts`
- **Fix:** Centralize seller earnings & commission calculation in `sellerService.getFinancialSummary` (deducting approved/processed `RefundRequest` shares proportionally on non-cancelled orders) and reuse the exact same numbers in `analyticsService.getSellerMetrics`. Prevent duplicate or over-amount refund requests in `paymentService`.

### `DF-008` — Seller Dashboard Revenue Chart Displays Global Platform Revenue Instead of Seller Revenue
- **Severity:** High
- **Affected Portals:** Seller
- **Root Cause:** `src/app/seller/(portal)/dashboard/page.tsx` and `src/app/seller/(portal)/analytics/page.tsx` called `analyticsService.getRevenueSeries()` with no `sellerId` filter, rendering marketplace-wide revenue instead of the logged-in seller's revenue!
- **Files:** `src/services/analytics.service.ts`, `src/app/seller/(portal)/dashboard/page.tsx`, `src/app/seller/(portal)/analytics/page.tsx`, `src/app/admin/(portal)/reports/page.tsx`
- **Fix:** Parameterize `getRevenueSeries({ sellerId, days })` and `getCategoryPerformance({ sellerId, days })` so Seller charts derive exclusively from that seller's order items, and add date-range filters (`7d`, `30d`, `All`) to Admin & Seller analytics/reports.

### `DF-009` — Buyer Account Lacks Support Ticket View & Customer-Visible Reply Thread
- **Severity:** Medium
- **Affected Portals:** Buyer, Support
- **Root Cause:** Support agents can reply to tickets (`supportService.addMessage`), sending a notification linking to `/notifications`, but buyers have no UI in the Buyer portal to view their tickets, read replies (excluding `isInternalNote`), reply, or submit a new support ticket.
- **Files:** `src/app/(buyer)/tickets/page.tsx`, `src/app/(buyer)/account/page.tsx`, `src/components/buyer/BuyerHeader.tsx`, `src/services/support.service.ts`
- **Fix:** Add `/tickets` in Buyer portal (linked from `/account` and `/orders/[id]` and Support notifications) allowing buyers to create tickets linked to orders, read public agent replies (`!isInternalNote`), and reply in real time.

### `DF-010` — Delivery Partner Ownership Check & Warehouse Picking Atomicity
- **Severity:** Medium
- **Affected Portals:** Delivery, Warehouse
- **Root Cause:** `deliveryService` methods (`confirmPickup`, `markOutForDelivery`, `completeDeliveryWithOtp`) did not verify `order.deliveryPartnerId === partnerId`, and `warehouseService.completePicking` mutated `pickedQuantity` before validating `transitionOrder`.
- **Files:** `src/services/delivery.service.ts`, `src/services/warehouse.service.ts`
- **Fix:** Enforce partner assignment ownership in `deliveryService` and validate transition before mutating `pickedQuantity` in `warehouseService`.

### `DF-011` — Form State Desync After Client Hydration / Cross-Tab Updates
- **Severity:** Medium
- **Affected Portals:** Buyer Account, Seller Onboarding/Settings, Admin Settings
- **Root Cause:** Several client pages initialized `useState(entity?.field ?? '')` on initial render before `useQuickMartStore` finished client hydration or after cross-tab `storage` updates.
- **Files:** `src/app/(buyer)/account/page.tsx`, `src/app/seller/(portal)/onboarding/page.tsx`, `src/app/seller/(portal)/settings/page.tsx`, `src/app/admin/(portal)/settings/page.tsx`
- **Fix:** Sync form state cleanly via `useEffect` on hydration/entity change so forms always reflect persisted `localStorage` data.

### `DF-012` — Same-Tab & Cross-Tab Synchronization Helpers
- **Severity:** Medium
- **Affected Portals:** All
- **Root Cause:** Services directly write to `localStorage`, relying on every caller remembering to call `useQuickMartStore.getState().refresh()`.
- **Files:** `src/lib/storage/storageManager.ts`, `src/store/useQuickMartStore.ts`
- **Fix:** Emit an in-tab custom storage sync event inside `setItem` / `removeItem` (`window.dispatchEvent(new CustomEvent('quickmart:local-change'))`) subscribed by `StoreProvider`, guaranteeing **zero missed UI updates** even if a component forgets `refresh()`, while cross-tab `storage` events keep multiple tabs synchronized automatically!
