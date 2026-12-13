# QuickMart — Multi-Vendor Quick Commerce Platform

**QuickMart** is an enterprise-grade, multi-vendor Quick Commerce marketplace built from scratch using **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and a **Premium Neumorphism UI** (Light & Dark modes) with **100% browser `localStorage` persistence**.

> **Important Note:** QuickMart is a zero-database frontend demonstration platform. All data is persisted in browser `localStorage`, and role authentication/payments/OTP/tracking are locally simulated. Client-side `localStorage` route protection is not production security.

---

## Six Role-Based Portals (One Application)

| Portal | Entry URL | Login URL | Demo Credentials |
|---|---|---|---|
| **Buyer Storefront** | `/` | `/login` | `buyer@quickmart.demo` / `demo123` |
| **Seller Portal** | `/seller` | `/seller/login` | `seller@quickmart.demo` / `demo123` |
| **Super Admin Panel** | `/admin` | `/admin/login` | `admin@quickmart.demo` / `demo123` |
| **Delivery Partner** | `/delivery` | `/delivery/login` | `delivery@quickmart.demo` / `demo123` |
| **Warehouse / Dark Store** | `/warehouse` | `/warehouse/login` | `warehouse@quickmart.demo` / `demo123` |
| **Customer Support** | `/support` | `/support/login` | `support@quickmart.demo` / `demo123` |

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts
- `npm run dev` — Start development server
- `npm run build` — Run production build
- `npm run lint` — Run ESLint
- `npm run test` — Run Vitest unit & integration tests
- `npm run test:e2e` — Run Playwright end-to-end tests

---

## Documentation Index
- [PROJECT_MASTER_PLAN.md](./PROJECT_MASTER_PLAN.md)
- [ROUTING_MAP.md](./ROUTING_MAP.md)
- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [DATA_MODEL.md](./DATA_MODEL.md)
- [LOCALSTORAGE_SCHEMA.md](./LOCALSTORAGE_SCHEMA.md)
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)
- [FEATURE_MATRIX.md](./FEATURE_MATRIX.md)
- [API_AND_SERVICE_DOCUMENTATION.md](./API_AND_SERVICE_DOCUMENTATION.md)
- [TASK_TRACKER.md](./TASK_TRACKER.md)
- [DEVELOPMENT_LOG.md](./DEVELOPMENT_LOG.md)
- [CHECKPOINT.md](./CHECKPOINT.md)
- [TESTING_REPORT.md](./TESTING_REPORT.md)
- [KNOWN_ISSUES.md](./KNOWN_ISSUES.md)
