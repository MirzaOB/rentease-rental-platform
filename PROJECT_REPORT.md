# RentEase — Detailed Project Report

**Project:** RentEase — Furniture & Appliance Rental Platform  
**Live Frontend (Vercel):** https://rentease-rental-platform-peach.vercel.app  
**Live Backend API (Render):** https://rentease-api-dzvs.onrender.com/api/v1/health  
**Source Repository (GitHub):** https://github.com/MirzaOB/rentease-rental-platform  
**Database & Realtime:** Neon PostgreSQL (`neondb`) + Neon Realtime  

---

## 1. Executive Summary

RentEase is a full-stack, mobile-first monthly rental platform for furniture and home appliances tailored to students and relocating professionals. Users select their delivery city, browse city-scoped inventory, choose flexible monthly tenure plans (`3`, `6`, `12`, `24` months), complete a simulated payment gateway checkout (UPI, Card, or NetBanking), submit KYC verification, and manage active rentals, extensions, maintenance tickets, and returns. Administrators manage inventory, KYC approvals, order fulfillment, return inspections, and WebP product media from an integrated Operations Console.

---

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19 (Vite), Tailwind CSS (Chocolate Truffle theme), Lucide Icons, React Router DOM, Zustand, TanStack Query, Axios |
| **Backend** | Node.js (ES6+ Modules), Express 5, Zod, JWT (`jsonwebtoken`), `bcryptjs`, Multer, Sharp (WebP image pipeline) |
| **Database** | PostgreSQL (Neon) + Prisma ORM (`v6.19.3`) |
| **Hosting & CI** | Vercel (Frontend), Render (Backend Web Service), Neon (Managed Postgres & Realtime), GitHub (`main` auto-deploy) |

---

## 3. Core Architecture & System Design

```text
Client (React + Vite on Vercel)
  ├── Zustand Stores: useAuthStore, useCartStore, useCityStore
  ├── TanStack Query + Axios (/api/v1/* with JWT Bearer interceptor)
  └── Protected Routes (RequireAuth) + Public Home / Auth Pages
          │
          ▼ HTTPS + CORS
Backend API (Express 5 on Render)
  ├── /api/v1/auth          (JWT + bcryptjs + Provider Allowlist)
  ├── /api/v1/cities        (City list & delivery SLAs)
  ├── /api/v1/products      (City/category/search/pagination + Sharp WebP upload)
  ├── /api/v1/rentals       (Atomic checkout, my-rentals, extend, return-request)
  ├── /api/v1/kyc           (Protected Multer document upload & status)
  ├── /api/v1/maintenance   (Issue tickets & photo uploads)
  ├── /api/v1/admin         (KPIs, KYC review, orders, inspections, inventory)
  └── /api/v1/realtime      (Live announcements)
          │
          ▼ Prisma ORM ($transaction)
Neon PostgreSQL + Neon Realtime
```

### Key Database Models (`server/db/schema.prisma`)
- **`User` & `KycDocument`:** Role-based access (`USER`, `ADMIN`, `VENDOR`), KYC workflow (`PENDING`, `SUBMITTED`, `APPROVED`, `REJECTED`).
- **`City` & `CityInventory`:** Multi-city support with per-city `totalUnits`, `availableUnits`, and `deliverySlaHours`.
- **`Category`, `Product`, & `TenurePlan`:** Furniture/Appliance catalog with multi-tenure monthly rent tiers and refundable `securityDeposit`.
- **`Order` & `RentalItem`:** One `RentalItem` per physical unit for independent extension, maintenance, and return tracking (`PENDING_DELIVERY`, `ACTIVE`, `RETURN_REQUESTED`, `RETURNED`, `EXTENDED`).
- **`MaintenanceTicket` & `ReturnInspection`:** Customer service tickets and deposit/damage reconciliation on return.

---

## 4. Implemented Features & Security Controls

### A. Authentication & Access Control
- **Strict Email Provider Allowlist (`server/src/routes/authRoutes.js`):** Registration accepts only verified consumer providers (`gmail.com`, `googlemail.com`, `outlook.com`, `hotmail.com`, `live.com`, `icloud.com`, `me.com`, `mac.com`, `yahoo.*`, `aol.com`), blocking temporary/disposable email domains at the Zod validation boundary.
- **Auth-Gated Browsing & Price Protection:**
  - Unauthenticated users can access only `/`, `/login`, and `/register`; protected pages (`/catalog`, `/products/:slug`, `/cart`, `/checkout`, `/kyc`, `/my-rentals`, `/admin`) redirect to `/login`.
  - `GET /api/v1/products` uses `optionalAuth` and strips `tenurePlans` and `securityDeposit` from unauthenticated responses so prices are never leaked via UI or network inspection; `GET /api/v1/products/:slug` requires JWT auth.
- **Password & Token Security:** Passwords hashed with `bcryptjs`; stateless JWT Bearer auth (`requireAuth`, `requireRole('ADMIN')`); Zod validation on `POST`/`PATCH` payloads.

### B. Atomic Inventory & Simulated Payment Gateway
- **RentEase Pay — Built-in Demo Gateway (`client/src/pages/CheckoutPage.jsx`, `server/src/controllers/rentalController.js`):**
  - Supports **UPI**, **Card** (tokenized test card preview — raw card details are never transmitted or stored), and **NetBanking**, with both **Simulate Success** and **Simulate Failed Payment** paths.
  - Failed simulated payments return `402 PAYMENT_FAILED` before any database transaction runs.
  - On success, `totalMonthlyRent` and `totalDeposit` are computed server-side from database pricing inside `prisma.$transaction()`, conditionally decrementing `CityInventory.availableUnits` (`{ gte: item.quantity }`) to prevent race-condition double-booking, and returning a server-generated `pay_sim_*` transaction reference.

### C. Post-Order Lifecycle & Admin Operations
- **Customer Portal:** KYC document upload (`KycPage.jsx`), active rental tracking, tenure extension (`+3 / +6 / +12` months), return requests, and maintenance ticket submission (`MyRentalsPage.jsx`).
- **Admin Operations Console (`AdminDashboardPage.jsx`):** Live KPI summary, KYC approval/rejection, order status progression, maintenance ticket resolution, return inspection with automatic stock restoration, city management, and product catalog management with Sharp WebP image upload/conversion.

### D. Responsive UI & Branding
- **Mobile-First Layout:** Responsive across `320px+` phones, tablets, and desktops (`Navbar.jsx`, `HomePage.jsx`, `CatalogPage.jsx`, `CartPage.jsx`, `AdminDashboardPage.jsx`).
- **Brand Identity:** Chocolate Truffle design palette (`#713600`, `#C05800`, `#FDFBD4`, `#38240D`) with a custom RentEase SVG sofa tab favicon (`client/public/favicon.svg`).

---

## 5. Verification Summary

- **Frontend Lint & Production Build:** `npm run lint` (`oxlint`, 0 warnings / 0 errors across 26 files) and `npm run build` (`vite build`) pass cleanly.
- **Backend Validation & API Checks:** Syntax checks (`node --check`), email allowlist rejection tests (`422 VALIDATION_ERROR`), and simulated failed payment checks (`402 PAYMENT_FAILED`) verified locally; production CORS headers, Neon Realtime `allowedOrigins`, and `/api/v1/health` verified against live deployments.

---

## 6. Repository Documentation Map

- [README.md](README.md) — Setup, environment variables, and local run instructions
- [prd.md](prd.md) — Product requirements and MVP scope
- [architecture.md](architecture.md) — System architecture and API contract
- [design.md](design.md) — Chocolate Truffle UI design tokens and guidelines
- [status.md](status.md) — Phase-by-phase build log and architectural decisions
