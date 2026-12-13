# QuickMart — System Architecture

## 1. Overview

QuickMart is a single-deployment Next.js App Router frontend application implementing six distinct role-based portals unified over one shared browser `localStorage` data plane and service layer.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    NEXT.JS APP ROUTER (ONE APPLICATION)                 │
├──────────┬──────────┬──────────┬──────────┬──────────────┬──────────────┤
│  Buyer   │  Seller  │  Admin   │ Delivery │  Warehouse   │   Support    │
│   (/)    │(/seller) │ (/admin) │(/delivery│ (/warehouse) │  (/support)  │
└────┬─────┴────┬─────┴────┬─────┴────┬─────┴──────┬───────┴──────┬───────┘
     │          │          │          │            │              │
     └──────────┴──────────┴────┬─────┴────────────┴──────────────┘
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│            GLOBAL STATE & HYDRATION (Zustand + StoreProvider)           │
└───────────────────────────────┬─────────────────────────────────────────┘
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│             SHARED BUSINESS SERVICES (src/services/*.service.ts)        │
│  auth | product | order (FSM) | inventory | cart | checkout | analytics │
└───────────────────────────────┬─────────────────────────────────────────┘
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│         CENTRALIZED LOCALSTORAGE ENGINE (src/lib/storage/*.ts)          │
│         Zero Database · Client-Safe SSR Guard · Schema Versioning       │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Folder Structure

```text
src/
├── app/
│   ├── layout.tsx                   # Root HTML, fonts, Theme & Store providers, Sonner Toaster
│   ├── globals.css                  # Neumorphic CSS tokens (light/dark) + Tailwind v4 base
│   ├── not-found.tsx                # Global Neumorphic 404
│   ├── unauthorized/page.tsx        # Role mismatch / unauthorized page
│   ├── (buyer)/                     # Buyer Portal (/)
│   ├── seller/                      # Seller Portal (/seller/*)
│   ├── admin/                       # Admin Panel (/admin/*)
│   ├── delivery/                    # Delivery Partner Portal (/delivery/*)
│   ├── warehouse/                   # Warehouse / Dark Store Portal (/warehouse/*)
│   └── support/                     # Customer Support Portal (/support/*)
├── components/
│   ├── ui/                          # Reusable Neumorphic primitives (Button, Card, Input, Table, Modal, Drawer...)
│   ├── shared/                      # Cross-portal utilities (ThemeToggle, NotificationBell, StatusBadge, EmptyState, ChartCard)
│   ├── buyer/                       # Buyer storefront components (Header, ProductCard, CartDrawer, LocationModal...)
│   ├── seller/                      # Seller portal components (Sidebar, ProductForm, PayoutSummary...)
│   ├── admin/                       # Admin panel components (Sidebar, ApprovalQueue, SettingsPanel...)
│   ├── delivery/                    # Delivery mobile-first components (TaskCard, OtpModal...)
│   ├── warehouse/                   # Warehouse components (PickingChecklist, PackingStation...)
│   └── support/                     # Support components (TicketThread, ChatConsole...)
├── context/
│   ├── StoreProvider.tsx            # Client-safe localStorage hydration + cross-tab sync
│   └── ThemeProvider.tsx            # Light/dark mode persistence
├── store/
│   └── useQuickMartStore.ts         # Reactive Zustand store backed by localStorage
├── lib/
│   ├── storage/                     # Storage manager + 17 domain storage modules
│   ├── seed/                        # Realistic initial demo dataset (48 products, 12 categories, etc.)
│   ├── validation/                  # Zod schemas for forms & storage validation
│   └── utils/                       # Currency (INR), CSV export, date formatting, IDs, cn()
├── services/                        # 18 shared domain services + Order Workflow State Machine
└── types/                           # Shared TypeScript interfaces
```

---

## 3. Order Lifecycle State Machine (`src/services/order.service.ts`)

Every portal uses `orderService.transitionOrder(orderId, nextStatus, actor, options)`. Arbitrary status jumps are rejected.

Allowed Transitions:
- `PENDING` → `CONFIRMED` | `CANCELLED`
- `CONFIRMED` → `ACCEPTED` | `PICKING` | `CANCELLED`
- `ACCEPTED` → `PROCESSING` | `PICKING` | `CANCELLED`
- `PROCESSING` → `PICKING` | `CANCELLED`
- `PICKING` → `PACKING` | `CANCELLED`
- `PACKING` → `READY_FOR_PICKUP`
- `READY_FOR_PICKUP` → `ASSIGNED`
- `ASSIGNED` → `PICKED_UP` | `READY_FOR_PICKUP` (if rider rejects)
- `PICKED_UP` → `OUT_FOR_DELIVERY`
- `OUT_FOR_DELIVERY` → `DELIVERED`
- `DELIVERED` → `RETURN_REQUESTED`
- `RETURN_REQUESTED` → `RETURNED` | `REFUND_PENDING`
- `RETURNED` → `REFUND_PENDING`
- `CANCELLED` → `REFUND_PENDING` (when prepaid)
- `REFUND_PENDING` → `REFUNDED`

---

## 4. Security & Demo Boundaries

- **No Database:** All persistence is browser-local via `localStorage`.
- **Client-Side Demo Auth:** Route protection (`PortalGuard`) checks `quickmart_current_session` and enforces role separation in the UI. As documented in `README.md` and login helpers, client-side `localStorage` auth is for demonstration only and can be inspected/modified in browser DevTools.
