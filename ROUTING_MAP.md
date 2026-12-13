# QuickMart — Routing Map

All portals live inside **one Next.js App Router application** under `src/app/`. Each portal uses its own layout, navigation shell, and auth guard where required.

---

## 1. Public & Buyer Portal (`/`)

| Route | Access | Purpose |
|---|---|---|
| `/` | Public / Buyer | Buyer Homepage (hero, location selector, categories, deals, trending, top sellers, essentials) |
| `/login` | Public | Customer demo login |
| `/register` | Public | Customer demo registration |
| `/products` | Public / Buyer | Full product catalog with search, category/brand/price/rating filters, sorting, pagination |
| `/products/[slug]` | Public / Buyer | Product Detail Page (gallery, pricing, stock, seller info, reviews, related products, add to cart/wishlist) |
| `/categories/[slug]` | Public / Buyer | Category-filtered product listing |
| `/cart` | Public / Buyer | Persistent shopping cart, coupon preview, fee breakdown, quantity validation |
| `/checkout` | Buyer (or guest prompt to login) | Address selection, order summary, coupon application, demo payment method, order placement |
| `/orders` | Buyer | Customer order list with status tabs |
| `/orders/[id]` | Buyer | Order details, live simulated progress timeline, delivery partner card, invoice preview, cancel/return/reorder |
| `/account` | Buyer | Customer profile, preferences, theme toggle, logout |
| `/wishlist` | Buyer | Saved wishlist items with move-to-cart |
| `/addresses` | Buyer | Saved delivery addresses CRUD + default selection + pincode check |
| `/notifications` | Buyer | Buyer notification center |

---

## 2. Seller / Vendor Portal (`/seller`)

| Route | Access | Purpose |
|---|---|---|
| `/seller` | Redirects to `/seller/dashboard` (if authed) or `/seller/login` | Entry point for Seller portal |
| `/seller/login` | Public | Seller demo login |
| `/seller/register` | Public | Seller registration & store signup |
| `/seller/onboarding` | Seller | Store setup & demo KYC verification submission |
| `/seller/dashboard` | Seller | Sales, orders, commission, payout summary, low stock, revenue chart, recent orders |
| `/seller/products` | Seller | Seller's product catalog, approval status, search & filters |
| `/seller/products/new` | Seller | Create new product (enters `PENDING_APPROVAL` for Admin review) |
| `/seller/products/[id]/edit` | Seller | Edit seller-owned product |
| `/seller/orders` | Seller | Incoming, accepted, processing, ready, completed, cancelled orders + accept/reject/prepare actions |
| `/seller/inventory` | Seller | Stock levels, adjustments, movement logs, low-stock alerts |
| `/seller/pricing` | Seller | Pricing, discounts, promotional availability |
| `/seller/earnings` | Seller | Gross sales, commission breakdown, refund deductions, net earnings |
| `/seller/payouts` | Seller | Pending & paid payout history, payout request simulation |
| `/seller/analytics` | Seller | Product performance, sales trends, order metrics |
| `/seller/reports` | Seller | Filterable sales/order/inventory reports with CSV export |
| `/seller/settings` | Seller | Store profile, business info, notifications, theme, demo password, logout |

---

## 3. Super Admin Panel (`/admin`)

| Route | Access | Purpose |
|---|---|---|
| `/admin` | Redirects to `/admin/dashboard` or `/admin/login` | Entry point for Super Admin |
| `/admin/login` | Public | Super Admin demo login |
| `/admin/dashboard` | Admin | Platform KPIs, revenue/order/category charts, pending approvals, alerts |
| `/admin/sellers` | Admin | Seller list, details, add/edit, approve/reject/suspend/activate, KYC & earnings |
| `/admin/customers` | Admin | Customer directory, order history, activate/suspend |
| `/admin/products` | Admin | All platform products, approve/reject, publish/unpublish, edit/delete |
| `/admin/categories` | Admin | Category CRUD, sort order, active toggle, safe delete check |
| `/admin/orders` | Admin | All platform orders, status inspection, delivery assignment, cancellations |
| `/admin/inventory` | Admin | Platform-wide inventory & warehouse stock overview |
| `/admin/warehouses` | Admin | Dark store CRUD, manager assignment, capacity & stock overview |
| `/admin/delivery-partners` | Admin | Rider CRUD, approval, availability, order assignment, earnings |
| `/admin/coupons` | Admin | Coupon CRUD, discount rules, validity windows, usage limits |
| `/admin/payments` | Admin | Demo payment transactions ledger |
| `/admin/refunds` | Admin | Refund requests queue, approve/reject, linked order/payment sync |
| `/admin/commissions` | Admin | Default & per-seller commission rates, settlement summary |
| `/admin/reports` | Admin | Multi-dimensional analytics & CSV exports |
| `/admin/roles` | Admin | Role & permission matrix management |
| `/admin/settings` | Admin | Branding, INR formatting, tax/delivery/handling fees, theme, Demo Data Reset |

---

## 4. Delivery Partner Portal (`/delivery`)

| Route | Access | Purpose |
|---|---|---|
| `/delivery` | Redirects to `/delivery/dashboard` or `/delivery/login` | Entry point for Delivery Partner |
| `/delivery/login` | Public | Delivery Partner demo login |
| `/delivery/dashboard` | Delivery | Online/offline toggle, active task summary, daily earnings & incentives |
| `/delivery/tasks` | Delivery | New delivery requests (accept/reject) & assigned pickups |
| `/delivery/active-order` | Delivery | Step-by-step pickup confirmation, transit status updates, demo OTP verification, completion |
| `/delivery/history` | Delivery | Completed & cancelled delivery logs |
| `/delivery/earnings` | Delivery | Daily/weekly payouts, per-order fee, incentive breakdown |
| `/delivery/profile` | Delivery | Rider details, vehicle info, notifications, theme, logout |

---

## 5. Warehouse / Dark Store Portal (`/warehouse`)

| Route | Access | Purpose |
|---|---|---|
| `/warehouse` | Redirects to `/warehouse/dashboard` or `/warehouse/login` | Entry point for Warehouse Manager |
| `/warehouse/login` | Public | Warehouse Manager demo login |
| `/warehouse/dashboard` | Warehouse | Dark store KPIs, queue counts, low-stock & expiry alerts |
| `/warehouse/orders` | Warehouse | All incoming warehouse orders |
| `/warehouse/picking` | Warehouse | Picking queue with item checklist & availability verification |
| `/warehouse/packing` | Warehouse | Packing queue, seal/bag confirmation, mark ready for dispatch |
| `/warehouse/inventory` | Warehouse | Stock levels, manual stock adjustments, movement history |
| `/warehouse/transfers` | Warehouse | Inter-warehouse stock transfer requests & receipts |
| `/warehouse/expiry` | Warehouse | Batch expiry tracking & near-expiry alerts |
| `/warehouse/reports` | Warehouse | Operational throughput & inventory CSV reports |

---

## 6. Customer Support Portal (`/support`)

| Route | Access | Purpose |
|---|---|---|
| `/support` | Redirects to `/support/dashboard` or `/support/login` | Entry point for Support Agent |
| `/support/login` | Public | Support Agent demo login |
| `/support/dashboard` | Support | Open tickets, SLA/priority breakdown, escalation queue |
| `/support/tickets` | Support | Ticket management, assignment, priority, status, replies & internal notes |
| `/support/customers` | Support | Customer lookup & profile/order summary |
| `/support/orders` | Support | Order lookup, cancellation & refund assistance |
| `/support/refunds` | Support | Support-initiated refund & replacement coordination |
| `/support/chat` | Support | Simulated customer support live chat console |

---

## 7. System & Guard Routes

| Route | Purpose |
|---|---|
| `/unauthorized` | Role mismatch explanation with one-click navigation back to the user's authorized portal |
| `not-found.tsx` | Neumorphic 404 page preserving portal navigation context |
