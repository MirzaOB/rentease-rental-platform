# RentEase – System Architecture & Tech Stack

## 1. Confirmed Technology Stack
| Layer | Technology | Rationale |
|---|---|---|
| **Frontend** | React.js (Vite) + JavaScript (ES6+) | Fast HMR, smooth SPA experience for tenure sliders, filters, and dashboards |
| **Styling & UI** | Tailwind CSS + Lucide Icons | Mobile-first responsive UI, Rentomojo-inspired design tokens, tiny CSS bundle |
| **Routing & State** | React Router DOM + Zustand + TanStack Query | Clean routing, lightweight client state (city/cart/auth), cached server state |
| **Backend** | Node.js (LTS) + Express.js (ES6+ ESM) | Decoupled REST API (`/api/v1/*`), clean middleware pipeline |
| **Database & ORM** | PostgreSQL + Prisma ORM | ACID transactions for inventory locking, relational deposit ledger, `JSONB` specs |
| **Auth & Validation** | JWT (`jsonwebtoken`) + `bcryptjs` + `zod` | Stateless role-based auth (`USER`, `ADMIN`, `VENDOR`) and strict payload validation |
| **File Uploads** | `multer` (local `/uploads` in dev, S3-ready) | KYC documents and maintenance issue photos |
| **Deployment** | Vercel / Netlify (FE) + Render / Railway (BE) + Neon / Supabase (DB) | Zero-DevOps CI/CD, free-tier friendly |

---

## 2. Repository Structure
```text
RentEase/
├── client/                         # React.js (Vite) Frontend
│   ├── public/
│   └── src/
│       ├── components/             # Reusable UI (Navbar, CityModal, ProductCard, TenureSelector)
│       ├── context/                # Store / Zustand slices (useAuthStore, useCartStore, useCityStore)
│       ├── pages/                  # Route pages (Home, Catalog, ProductDetail, Checkout, MyRentals, Admin)
│       ├── services/               # Axios API client & endpoint wrappers
│       ├── utils/                  # Formatters (currency, dates)
│       ├── App.jsx
│       └── main.jsx
├── server/                         # Node.js + Express.js REST API
│   ├── prisma/
│   │   ├── schema.prisma           # PostgreSQL data model
│   │   └── seed.js                 # Initial cities, categories, products, admin user
│   ├── uploads/                    # Local dev storage for KYC & maintenance photos (gitignored)
│   └── src/
│       ├── config/                 # Env, Prisma client, multer config
│       ├── controllers/            # Request handlers per resource
│       ├── middlewares/            # authMiddleware, roleMiddleware, validateMiddleware, errorHandler
│       ├── routes/                 # /api/v1/* route definitions
│       ├── services/               # Business logic (transactions, pricing, deposit math)
│       ├── app.js                  # Express app setup
│       └── server.js               # Entry point
├── prd.md
├── architecture.md
├── plan.md
├── design.md
├── AGENTS.md
├── status.md
├── .env.example
└── .gitignore
```

---

## 3. Database Schema (PostgreSQL + Prisma)
Key models and relationships:
- **`User`**: `id`, `name`, `email`, `phone`, `passwordHash`, `role` (`USER` | `ADMIN` | `VENDOR`), `kycStatus` (`PENDING` | `SUBMITTED` | `APPROVED` | `REJECTED`), `createdAt`.
- **`KycDocument`**: `id`, `userId`, `idType`, `idNumber`, `docUrl`, `workOrStudentProofUrl`, `adminNotes`, `reviewedAt`.
- **`City`**: `id`, `name`, `slug`, `state`, `isActive`, `deliverySlaHours`.
- **`Vendor`** *(extensible)*: `id`, `name`, `contactEmail`, `isInternal` (default `true` for RentEase fleet).
- **`Category`**: `id`, `name`, `slug`, `type` (`FURNITURE` | `APPLIANCE`), `imageUrl`.
- **`Product`**: `id`, `title`, `slug`, `description`, `categoryId`, `vendorId` (optional), `images` (`String[]`), `specs` (`Json`), `securityDeposit`, `isActive`.
- **`TenurePlan`**: `id`, `productId`, `months` (`3 | 6 | 12 | 24`), `monthlyRent`.
- **`CityInventory`**: `id`, `productId`, `cityId`, `totalUnits`, `availableUnits`.
- **`Order`**: `id`, `userId`, `cityId`, `deliveryAddress`, `deliveryDate`, `deliverySlot`, `totalMonthlyRent`, `totalDeposit`, `paymentStatus`, `orderStatus`, `createdAt`.
- **`RentalItem`**: `id`, `orderId`, `productId`, `tenureMonths`, `monthlyRent`, `depositAmount`, `startDate`, `endDate`, `status` (`PENDING_DELIVERY` | `ACTIVE` | `RETURN_REQUESTED` | `RETURNED` | `EXTENDED`).
- **`MaintenanceTicket`**: `id`, `rentalItemId`, `userId`, `issueType`, `description`, `photoUrl`, `preferredDate`, `status` (`OPEN` | `ASSIGNED` | `IN_PROGRESS` | `RESOLVED`), `resolutionNotes`.
- **`ReturnInspection`**: `id`, `rentalItemId`, `pickupDate`, `conditionStatus`, `damageDeduction`, `refundAmount`, `refundStatus`, `inspectedBy`.

---

## 4. REST API Contract (`/api/v1/`)
All responses use a standard JSON envelope:
```json
{
  "success": true,
  "data": {},
  "pagination": { "page": 1, "limit": 12, "total": 40, "totalPages": 4 }
}
```

### Endpoint Groups
- **Auth (`/api/v1/auth`)**: `POST /register`, `POST /login`, `GET /me`
- **Cities (`/api/v1/cities`)**: `GET /` (active cities), `POST /` (Admin)
- **Catalog (`/api/v1/products`)**: `GET /?city=&category=&search=&page=&limit=`, `GET /:slug`, `POST /` (Admin), `PATCH /:id` (Admin)
- **KYC (`/api/v1/kyc`)**: `POST /submit`, `GET /status`, `GET /admin/queue` (Admin), `PATCH /admin/:id/review` (Admin)
- **Orders & Rentals (`/api/v1/rentals`)**: `POST /checkout`, `GET /my-rentals`, `PATCH /:id/extend`, `POST /:id/return-request`
- **Maintenance (`/api/v1/maintenance`)**: `POST /`, `GET /my-tickets`, `GET /admin/tickets` (Admin), `PATCH /admin/:id` (Admin)
- **Admin Analytics & Logistics (`/api/v1/admin`)**: `GET /kpis`, `GET /orders`, `PATCH /orders/:id/status`, `POST /returns/:rentalItemId/inspect`
