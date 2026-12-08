# RentEase – Project Status & Decision Tracker

## Current State
- **Active Phase:** Phase 9 Complete (WebP Image Pipeline, Navbar Redesign, Cloud Deployment Setup)
- **Next Action:** Ready for cloud deployment (Vercel + Render + Neon) or GitHub push

---

## Key Architectural Decisions
| Date | Decision | Rationale |
|---|---|---|
| 2026-11-25 | **React.js (Vite) + Tailwind CSS (JS)** | Fast SPA navigation for tenure calculators and decoupled client/server architecture |
| 2026-11-25 | **Node.js + Express.js REST API** | Clean `/api/v1/*` endpoints matching project requirements |
| 2026-11-25 | **PostgreSQL + Prisma ORM** | ACID transactions for unit locking and relational security deposit/damage ledger |
| 2026-11-25 | **Simulated Payment (Payment-Ready)** | Focus MVP on rental lifecycle, KYC, and inventory without live gateway blockers |
| 2026-11-25 | **Single-Fleet MVP + `vendorId` Hook** | Mirrors Rentomojo for MVP while keeping schema extensible for multi-vendor later |
| 2026-11-29 | **Sharp WebP Pipeline** | High-performance image conversion on product upload to optimize bandwidth and LCP |
| 2026-11-29 | **Public Product / Protected KYC Split** | Products publicly accessible; customer KYC & maintenance tickets strictly JWT-protected |

---

## Phase Progress Log
- [x] **Phase 0:** Created `prd.md`, `architecture.md`, `plan.md`, `AGENTS.md`, `status.md`, `design.md`, `.gitignore`, `.env.example`.
- [x] **Phase 1:** Scaffolded `server/` (Express + Prisma 6 + Zod + JWT + bcryptjs + Multer) and `client/` (React + Vite + Tailwind Chocolate Truffle theme); migrated PostgreSQL (`20261126141428_init`), seeded 5 cities & 8 products, and verified `/api/v1/health` + `vite build`.
- [x] **Phase 2:** Built & verified `/api/v1/auth` (register, login, me + JWT + bcryptjs), `/api/v1/cities`, and `/api/v1/products` (city/category/search filtering + pagination + RBAC).
- [x] **Phase 3:** Built Chocolate Truffle React storefront (`HomePage`, `CatalogPage`, `ProductDetailPage`, `AuthPage`, `CitySelectorModal`, `TenureSelector`, `useCityStore`, `useAuthStore`, `useCartStore`) and verified `vite build`.
- [x] **Phase 4:** Implemented atomic `POST /api/v1/rentals/checkout` (`$transaction` stock lock), `POST /api/v1/kyc/submit` (Multer upload), and React `CartPage`, `CheckoutPage`, `KycPage`. Verified with 6/6 API tests, `oxlint` (0 warnings), and `vite build`.
- [x] **Phase 5:** Built `/api/v1/rentals/my-rentals`, `/:id/extend`, `/:id/return-request`, `/api/v1/maintenance` (create + list), and React `MyRentalsPage.jsx`. Verified with 6/6 API tests, `oxlint` (0 warnings), and `vite build`.
- [x] **Phase 6:** Built `/api/v1/admin/*` (KPIs, KYC review, Order status, Maintenance desk, Return inspection + atomic stock restore, Inventory) and `AdminDashboardPage.jsx`. Verified with 8/8 Admin API tests, `oxlint` (0 warnings), and `vite build`.
- [x] **Phase 7:** Added curated product photography to `seed.js` with `onError` icon fallback in `ProductThumbnail.jsx`, protected `/api/v1/uploads/:filename`, added `/products/categories` & `/products/admin/all`, and built the Admin Catalog Manager tab + inline stock editor.
- [x] **Phase 8:** Added mobile navigation drawer & search in `Navbar.jsx`, rent sorting in `CatalogPage.jsx`, and 404 fallback in `App.jsx`; consolidated DB files in `server/db/` and wrote `README.md`.
- [x] **Phase 9:** Built automated WebP image conversion pipeline (`sharp`), updated Admin product modal with upload and conversion buttons, enabled public catalog image routing, polished responsive navbar with user dropdown, and established cloud deployment configs (`vercel.json`, `ci.yml`).
