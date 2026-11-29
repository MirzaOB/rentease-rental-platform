# RentEase – Incremental Implementation Plan

Build phases are ordered so each milestone produces a verifiable working slice.

---

## Phase 1: Project Scaffolding & Database Foundation
- [x] Initialize `server/` (`npm init -y`, Express, Prisma, Zod, JWT, bcryptjs, Multer, CORS, dotenv).
- [x] Initialize `client/` (`npm create vite@latest` with React + Tailwind CSS + Lucide React + React Router + Zustand + Axios).
- [x] Write `server/prisma/schema.prisma` with all core models (`User`, `City`, `Category`, `Product`, `TenurePlan`, `CityInventory`, `Order`, `RentalItem`, `KycDocument`, `MaintenanceTicket`, `ReturnInspection`).
- [x] Run initial Prisma migration and seed (`20261126141428_init` applied; 5 cities & 8 products seeded).
- [x] Verify `/api/v1/health` endpoint and Vite client build.

## Phase 2: Authentication, Cities & Product Catalog API
- [x] Implement JWT auth (`register`, `login`, `me`) and role middleware (`USER`, `ADMIN`).
- [x] Implement `/api/v1/cities` and `/api/v1/products` with city-scoped inventory filtering, category filtering, search, and pagination.
- [x] Test endpoints against live PostgreSQL.

## Phase 3: Storefront UI & Dynamic Tenure Pricing (React)
- [x] Build global layout: Header with **City Selector Modal**, Search bar, Cart badge, Auth state, and Footer.
- [x] Build **Home Page**: Hero banner, category quick-links (Furniture, Appliances), featured city rentals, and value propositions.
- [x] Build **Catalog Page**: Category tabs, search filter, responsive product grid, and pagination.
- [x] Build **Product Detail Page**: Category-aware visual, **Interactive Tenure Selector (`3 / 6 / 12 / 24` mo)** updating monthly rent & savings live, city delivery SLA, and "Add to Cart".

## Phase 4: Cart, Simulated Checkout & KYC Flow
- [x] Build **Cart Page** with quantity controls, monthly rent total, and refundable deposit breakdown.
- [x] Build **Checkout Page**: Delivery address form, date & time slot picker, simulated payment confirmation.
- [x] Implement atomic `POST /api/v1/rentals/checkout` (Prisma `$transaction` decrementing `CityInventory` and creating `Order` + `RentalItem`s).
- [x] Build **KYC Submission Form** & `/api/v1/kyc/submit` with Multer file upload.

## Phase 5: Customer Portal ("My Rentals" & Maintenance)
- [x] Build **My Rentals Dashboard**: Active subscriptions, rental history, tenure extension button (`+3 mo`), and return/pickup request action.
- [x] Build **Maintenance Request Flow**: Create ticket with issue type, description, optional photo upload, and preferred technician date; track ticket status.

## Phase 6: Admin Operations Dashboard & Verification
- [x] Build **Admin Dashboard**: KPI summary cards (Active Rentals, MRR, Utilization Rate, Open Tickets, Pending KYC).
- [x] Build **Inventory Manager**: City-wise stock overview (`GET /admin/inventory`, `PATCH /admin/inventory/:id`).
- [x] Build **KYC & Order Queue**: Approve/reject KYC documents (auto-confirming `KYC_PENDING` orders), update order delivery status.
- [x] Build **Maintenance & Return Inspection**: Resolve tickets, record return damage deductions, process deposit refunds, and restore city stock atomically.
- [x] Final end-to-end verification across User and Admin flows.

## Phase 7: Product Photography & Admin Catalog Manager
- [x] Add curated product photography to `server/prisma/seed.js` and `onError` fallback in `ProductThumbnail.jsx`.
- [x] Add `GET /api/v1/products/categories` and `GET /api/v1/products/admin/all`.
- [x] Build Admin **Catalog** tab (list, toggle Active/Hidden, and Add Product modal with 4 tenure plans & per-city stock).

## Phase 8: Mobile UX Polish, Catalog Sorting & 404 Handling
- [x] Add mobile navigation drawer with search, city-aware links, and auth actions in `Navbar.jsx`.
- [x] Add rent sorting (`Low to High` / `High to Low`) in `CatalogPage.jsx` and `*` 404 fallback in `App.jsx`.
