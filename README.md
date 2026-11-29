# RentEase — Furniture & Appliance Rental Platform

A full-stack, mobile-first monthly rental platform for furniture and home appliances. Built for students and relocating professionals with city-scoped inventory, dynamic tenure pricing (`3 / 6 / 12 / 24` months), refundable security deposits, KYC verification, maintenance ticketing, and an Admin Operations Console.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19 (Vite) + Tailwind CSS (Chocolate Truffle theme) + Lucide Icons + React Router DOM + Zustand + TanStack Query + Axios |
| **Backend** | Node.js (ES6+ Modules) + Express.js 5 + Zod + JWT (`jsonwebtoken`) + `bcryptjs` + Multer |
| **Database** | PostgreSQL + Prisma ORM (`v6.19.3`) |

---

## Project Structure

```text
RentEase/
├── client/                         # React + Vite Frontend
│   ├── src/
│   │   ├── components/             # Navbar, Footer, CitySelectorModal, ProductCard, TenureSelector
│   │   ├── context/                # Zustand stores (useAuthStore, useCartStore, useCityStore)
│   │   ├── pages/                  # Home, Catalog, ProductDetail, Cart, Checkout, Kyc, MyRentals, AdminDashboard
│   │   ├── services/               # Axios client with JWT Bearer interceptor
│   │   └── utils/                  # INR currency formatter
│   └── tailwind.config.js          # Chocolate Truffle design tokens (#713600, #C05800, #FDFBD4, #38240D)
│
├── server/                         # Node.js + Express REST API
│   ├── db/                         # All database files (schema, migrations, seed, Prisma client)
│   │   ├── migrations/             # PostgreSQL migration history
│   │   ├── client.js               # Shared PrismaClient instance
│   │   ├── schema.prisma           # Data models & relations
│   │   └── seed.js                 # Initial cities, categories, products, and demo accounts
│   ├── uploads/                    # Protected KYC & maintenance photo uploads (gitignored)
│   └── src/
│       ├── config/                 # Multer upload config
│       ├── controllers/            # Auth, City, Product, Rental, KYC, Maintenance, Admin handlers
│       ├── middlewares/            # JWT auth, RBAC role guard, Zod validation
│       ├── routes/                 # /api/v1/* REST endpoints
│       ├── app.js                  # Express app & error handler
│       └── server.js               # Server entry point
│
├── .env.example                    # Environment variable template
├── prd.md                          # Product Requirements Document
├── architecture.md                 # System Architecture & API Contract
├── design.md                       # Chocolate Truffle UI Design System
├── plan.md                         # Incremental Build Plan
└── status.md                       # Project Status & Decisions
```

---

## Prerequisites

- **Node.js** `v18+` (LTS recommended) and **npm**
- **PostgreSQL** `14+` running locally (or a cloud Postgres connection string from Neon / Supabase)

---

## How to Connect & Run Locally

### 1. Install Dependencies
```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` values into `server/.env` and `client/.env`:

**`server/.env`:**
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Note: URL-encode special characters in your password (e.g. @ -> %40)
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/rentease?schema=public"

JWT_SECRET="replace-with-a-long-random-secret"
JWT_EXPIRES_IN="7d"
UPLOAD_DIR="uploads"
MAX_FILE_SIZE_MB=5
```

**`client/.env`:**
```env
VITE_API_URL=http://localhost:5000/api/v1
```

### 3. Initialize & Seed the Database (`server/db/`)
```bash
cd server
npm run db:generate
npm run db:migrate
npm run db:seed
```
This creates the `rentease` PostgreSQL database, applies migrations from `server/db/migrations/`, and seeds 5 Indian cities (`Bengaluru`, `Mumbai`, `Delhi-NCR`, `Hyderabad`, `Pune`), 2 categories (`Furniture`, `Appliances`), 8 products with INR tenure pricing, and demo accounts.

### 4. Start Both Servers
Open two terminals:

- **Terminal 1 (Backend — `http://localhost:5000`):**
  ```bash
  cd server
  npm run dev
  ```
- **Terminal 2 (Frontend — `http://localhost:5173`):**
  ```bash
  cd client
  npm run dev
  ```

---

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@rentease.in` | `Admin@123` |
| **Customer** | `rahul@example.com` | `User@123` |

---

## How It Works (Core Flows)

1. **City-First Browsing:** Selecting a city in the navbar filters catalog availability and delivery SLA (`48–72 hrs`).
2. **Dynamic Tenure Pricing:** On any product page, switching between `3 / 6 / 12 / 24` months updates monthly rent and savings live.
3. **Atomic Checkout:** `POST /api/v1/rentals/checkout` runs inside `prisma.$transaction()`, computing rent and security deposit server-side and atomically decrementing `CityInventory`.
4. **KYC Verification:** Users upload Government ID + optional Student/Work proof (`POST /api/v1/kyc/submit`). Files are stored privately and served only to the document owner or `ADMIN` via `GET /api/v1/uploads/:filename`.
5. **My Rentals & Maintenance:** Customers can extend tenure (`+3 mo`), request return pickup, and submit maintenance tickets with optional photos.
6. **Admin Operations (`/admin`):** Admins view live KPIs (Active Rentals, MRR, Utilization %, Open Tickets, Pending KYC), approve/reject KYC, update delivery statuses, resolve maintenance tickets, settle return inspections/deposit refunds (restoring city stock), adjust inventory, and add/toggle catalog products.

---

## API Overview (`/api/v1`)

| Resource | Endpoints |
|---|---|
| **Health** | `GET /health` |
| **Auth** | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| **Cities** | `GET /cities`, `POST /cities` *(Admin)* |
| **Products** | `GET /products`, `GET /products/:slug`, `GET /products/categories`, `GET /products/admin/all` *(Admin)*, `POST /products` *(Admin)*, `PATCH /products/:id` *(Admin)* |
| **Rentals** | `POST /rentals/checkout`, `GET /rentals/my-rentals`, `PATCH /rentals/:rentalItemId/extend`, `POST /rentals/:rentalItemId/return-request` |
| **KYC** | `POST /kyc/submit`, `GET /kyc/status` |
| **Maintenance** | `POST /maintenance`, `GET /maintenance/my-tickets` |
| **Uploads** | `GET /uploads/:filename` *(Protected: Owner or Admin)* |
| **Admin** | `GET /admin/kpis`, `GET /admin/kyc-queue`, `PATCH /admin/kyc/:userId/review`, `GET /admin/orders`, `PATCH /admin/orders/:orderId/status`, `GET /admin/tickets`, `PATCH /admin/tickets/:ticketId`, `POST /admin/returns/:rentalItemId/inspect`, `GET /admin/inventory`, `PATCH /admin/inventory/:inventoryId` |
