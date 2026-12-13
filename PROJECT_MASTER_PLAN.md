# QuickMart — Project Master Plan

## 1. Executive Summary

**QuickMart** is an enterprise-grade, multi-vendor Quick Commerce marketplace built from scratch as a **single Next.js (App Router) + TypeScript + Tailwind CSS application** with **six role-based URL portals** powered by a **centralized browser `localStorage` data architecture** and a **Premium Neumorphism UI** (supporting both Light and Dark themes).

- **Application Name:** QuickMart
- **Category:** Multi-Vendor Quick Commerce Marketplace (10–20 minute simulated hyperlocal delivery)
- **Database Policy:** **Zero database.** All persistence runs exclusively in browser `localStorage` via a client-safe centralized storage engine (`src/lib/storage/`).
- **Design Language:** Premium Neumorphism + Modern Quick Commerce + Minimal Luxury.

---

## 2. Application Roles & Portals

| Role | Base URL | Login URL | Primary Responsibility |
|---|---|---|---|
| **Buyer / Customer** | `/` | `/login` | Browse catalog, search/filter, manage cart & wishlist, checkout, track orders, manage addresses & reviews |
| **Seller / Vendor** | `/seller` | `/seller/login` | Onboarding/KYC demo, manage products & stock, fulfill orders, view commissions, payouts & reports |
| **Super Admin** | `/admin` | `/admin/login` | Platform governance: approve sellers & products, manage categories, orders, warehouses, riders, coupons, refunds, roles & settings |
| **Delivery Partner** | `/delivery` | `/delivery/login` | Toggle online availability, accept/reject assignments, pickup confirmation, demo OTP delivery completion, earnings |
| **Warehouse / Dark Store** | `/warehouse` | `/warehouse/login` | Order picking queue, packing confirmation, dispatch readiness, stock adjustments, inter-store transfers, expiry tracking |
| **Customer Support** | `/support` | `/support/login` | Ticket triage, customer & order lookup, refund/cancellation assistance, escalation, simulated live chat |

---

## 3. Core Architectural Principles

1. **Single Application, Single Source of Truth:** All six portals read and write the exact same `quickmart_*` keys in `localStorage`. No portal maintains isolated duplicate datasets.
2. **Service-Oriented Business Logic:** UI components call typed domain services (`src/services/*.service.ts`), never mutating `localStorage` directly.
3. **Strict Order State Machine:** Every portal transitions orders through `order.service.ts`, which validates allowed transitions, logs timestamps, updates stock reservations, and emits notifications.
4. **Client-Safe Hydration:** Storage is never touched during SSR. A central `StoreProvider` hydrates safely on mount, validates/migrates schema versions, and seeds realistic demo data only when uninitialized.
5. **Demo Security Transparency:** Route guards and role sessions operate client-side via `quickmart_current_session` for demonstration purposes; documentation explicitly notes this is not production server-side authentication.
6. **Premium Neumorphism Across Light & Dark Modes:** Semantic CSS custom properties (`--qm-bg`, `--qm-surface`, `--qm-shadow-raised`, `--qm-shadow-inset`, etc.) ensure consistent tactile depth, crisp contrast, and responsive layouts from 360px mobile to 1920px desktop.

---

## 4. Phased Roadmap

| Phase | Name | Scope |
|---|---|---|
| **Phase 0** | Requirements & Project Planning | Master plan, routes, feature matrix, data model, storage schema, design system, roadmap |
| **Phase 1** | Fresh Project Foundation | Next.js App Router, TypeScript, Tailwind CSS, dependencies, folder structure, tokens, Git init |
| **Phase 2** | Premium Neumorphic Design System | Light/dark themes, surfaces, shadows, inputs, buttons, cards, tables, modals, drawers, charts |
| **Phase 3** | Routing & Application Shells | Six distinct role layouts, navigation, headers, route groups, unauthorized & not-found pages |
| **Phase 4** | LocalStorage & Data Foundation | Centralized storage engine, Zod validation, migrations, 45+ demo products, shared services |
| **Phase 5** | Authentication & Role Access | Role logins, buyer/seller registration, demo quick-fill helpers, session persistence, route guards |
| **Phase 6** | Buyer Website | Homepage, location selector, categories, search/filters/sort, PDP, wishlist, cart, profile |
| **Phase 7** | Seller Portal | Dashboard, onboarding/KYC, product CRUD, inventory, order acceptance, commissions, payouts, reports |
| **Phase 8** | Admin Panel | Governance dashboard, seller/product approvals, CRUD for all entities, coupons, refunds, roles, settings/reset |
| **Phase 9** | Warehouse Portal | Dark store dashboard, picking queue, packing, dispatch, stock transfers, expiry tracking |
| **Phase 10** | Delivery Portal | Mobile-first dashboard, availability toggle, task accept/reject, pickup, demo OTP verification, earnings |
| **Phase 11** | Cart, Checkout & Order Workflow | Validated checkout, address, coupons, demo payment, order creation, state machine, returns/refunds, invoice |
| **Phase 12** | Customer Support | Support dashboard, tickets, priorities, internal notes, customer/order lookup, refund assist, chat demo |
| **Phase 13** | Analytics & Reports | Real computed Recharts analytics & CSV export across portals |
| **Phase 14** | Complete Integration | Cross-portal end-to-end verification of all shared workflows |
| **Phase 15** | Quality Assurance | TypeScript, ESLint, Vitest unit/integration tests, Playwright E2E, responsive & theme verification |
| **Phase 16** | Final Polish & Documentation | UI polish, documentation audit, test report, README, final Git commit |
