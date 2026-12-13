# QuickMart — Unified Data Flow Architecture

## 1. Canonical Single Source of Truth

All six portals (`Buyer`, `Seller`, `Admin`, `Delivery`, `Warehouse`, `Support`) operate on **one canonical dataset** persisted in browser `localStorage` under `quickmart_*` keys and synchronized via `useQuickMartStore`.

```text
User Action (Any Portal UI)
        │
        ▼
Domain Service (src/services/*.service.ts)
  1. Read canonical records from src/lib/storage/
  2. Validate ownership, stock & state machine rules
  3. Compute atomic multi-record updates + audit/movements
  4. Persist via storageManager (emits 'quickmart:local-change')
        │
        ├──▶ Same Tab: StoreProvider listener updates Zustand revision -> All mounted views re-render
        └──▶ Other Tabs: Browser 'storage' event updates StoreProvider -> Other tabs re-render
```

---

## 2. Canonical Entities & Ownership

| Entity | Storage Key | Canonical Writer(s) | Readers |
|---|---|---|---|
| **Product** | `quickmart_products` | Seller (own products), Admin (all + approval) | Buyer (approved & active only), Seller, Admin, Warehouse |
| **InventoryRecord** | `quickmart_inventory` | `inventoryService` (`onHandQuantity - reservedQuantity = availableQuantity`) | Warehouse, Seller, Admin, Buyer (`product.stock` derived sum) |
| **StockMovement** | `quickmart_stock_movements` | `inventoryService` (idempotent ledger with `orderId`) | Warehouse, Seller, Admin |
| **Order** | `quickmart_orders` | `checkoutService` + `orderService` (FSM + `sellerFulfillments`) | Buyer, Seller (own items/group), Warehouse, Delivery, Admin, Support |
| **PaymentTransaction & RefundRequest** | `quickmart_payments`, `quickmart_refunds` | `checkoutService`, `orderService`, `paymentService` | Admin, Support, Buyer, Seller (deductions) |
| **SupportTicket** | `quickmart_support_tickets` | `supportService` | Support, Buyer (public replies only), Admin |
| **AppNotification** | `quickmart_notifications` | `notificationService` (business events only) | Targeted `recipientUserId` or `recipientRole` |

---

## 3. Inventory Accounting & Idempotency Flow

`Available Quantity = On-hand Quantity - Reserved Quantity`

1. **Product Created:** `onHand = initialStock`, `reserved = 0`, `available = initialStock`, movement `INITIAL_STOCK`.
2. **Buyer Places Order (`CONFIRMED`):**
   - Idempotency check: skip if `STOCK_RESERVED` already exists for `orderId`.
   - `reserved += qty`, `available = onHand - reserved`, movement `STOCK_RESERVED`.
3. **Order Dispatched (`READY_FOR_PICKUP` / `DELIVERED`):**
   - Idempotency check: skip if `ORDER_FULFILLED` already exists for `orderId`.
   - `reserved = max(0, reserved - qty)`, `onHand = max(0, onHand - qty)`, `available = onHand - reserved`, movement `ORDER_FULFILLED`.
   - Stock is **never deducted twice**.
4. **Order Cancelled Before Dispatch:**
   - Idempotency check: skip if `STOCK_RELEASED` already exists for `orderId`.
   - If `STOCK_RESERVED` occurred and `ORDER_FULFILLED` has not occurred: `reserved -= qty`, `available = onHand - reserved`, movement `STOCK_RELEASED`.
   - If cancelled after fulfillment: restore `onHand += qty`, movement `STOCK_IN`.
5. **Return Approved & Restocked:**
   - Idempotency check: `RETURN_RESTOCK` for `orderId` increments `onHand += qty`, `available = onHand - reserved`.

---

## 4. Multi-Seller Fulfillment & Order State Machine

- A Buyer checkout containing items from N sellers creates **one parent `Order`** with `sellerFulfillments[sellerId]` tracking each seller's individual status (`PENDING` → `ACCEPTED` → `PREPARING` → `READY` | `CANCELLED`).
- Seller A only sees and transitions `sellerFulfillments[sellerA]`; Seller B's items and private revenue remain isolated.
- Parent order status derives cleanly from its fulfillment groups and progresses through `ALLOWED_ORDER_TRANSITIONS` across Warehouse (`PICKING` → `PACKING` → `READY_FOR_PICKUP`) and Delivery (`ASSIGNED` → `PICKED_UP` → `OUT_FOR_DELIVERY` → `DELIVERED`).

---

## 5. Browser LocalStorage Transaction Boundary

Because `localStorage` lacks multi-key ACID transactions, QuickMart services validate all preconditions (stock availability, seller ownership, coupon limits, FSM transition validity) **before** mutating any storage keys, and use idempotency markers on stock/refund/earning side-effects so interrupted or repeated operations cannot corrupt balances.
