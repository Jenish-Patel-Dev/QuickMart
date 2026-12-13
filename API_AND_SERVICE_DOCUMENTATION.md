# QuickMart — Service Layer Documentation

All business logic resides in `src/services/`. UI components never compute prices, commissions, or order state transitions inline—they invoke these pure, typed services which persist through `src/lib/storage/`.

---

## Core Services

| Service | File | Responsibilities |
|---|---|---|
| **Auth Service** | `src/services/auth.service.ts` | Demo login by email/role, buyer/seller registration, session persistence (`quickmart_current_session`), logout, role/permission checks |
| **Product Service** | `src/services/product.service.ts` | Catalog queries (buyer-eligible published & approved only), seller-scoped queries, admin CRUD, approval/rejection, reviews |
| **Category Service** | `src/services/category.service.ts` | Category tree/list, sorting, CRUD with safe deletion check when products reference the category |
| **Seller Service** | `src/services/seller.service.ts` | Seller onboarding/KYC demo, admin approval/suspension, commission rates, payout requests & history |
| **Cart Service** | `src/services/cart.service.ts` | Add/update/remove cart items, wishlist toggle/move-to-cart, stock-cap validation, guest/user cart merge |
| **Checkout Service** | `src/services/checkout.service.ts` | Subtotal, product savings, coupon validation, delivery/handling/tax calculation, demo payment simulation, atomic order placement |
| **Order Service** | `src/services/order.service.ts` | Order State Machine (`ALLOWED_TRANSITIONS`), cross-portal order updates, cancellation, return/replacement, invoice summary |
| **Inventory Service** | `src/services/inventory.service.ts` | Warehouse stock lookup, reservation on order placement, deduction on dispatch, release on cancel, adjustments & movement logs (never negative) |
| **Coupon Service** | `src/services/coupon.service.ts` | Coupon CRUD, eligibility validation (date range, min order, usage limit, per-customer limit), discount calculation |
| **Payment & Refund Service** | `src/services/payment.service.ts` | Demo payment transactions, refund request creation, admin/support approval & rejection synced to order payment status |
| **Delivery Service** | `src/services/delivery.service.ts` | Partner availability toggle, order assignment, task accept/reject, pickup, demo OTP verification, earnings calculation |
| **Warehouse Service** | `src/services/warehouse.service.ts` | Dark store CRUD, picking & packing workflows, inter-warehouse stock transfers, expiry tracking |
| **Support Service** | `src/services/support.service.ts` | Ticket CRUD, assignment, priority/status changes, customer-visible replies vs. internal notes, escalation, chat demo |
| **Notification & Audit Service** | `src/services/notification.service.ts` | Role/user notifications, mark read/all read, administrative audit trail logging |
| **Analytics & Report Service** | `src/services/analytics.service.ts` | Derived KPIs, time-series revenue/order charts, category/seller performance, filtered CSV export |
| **Settings Service** | `src/services/settings.service.ts` | Platform configuration (INR, fees, taxes, commission defaults, pincodes, role permissions, demo reset) |
