# RentEase – Agent & Repository Rules

## 1. Tech Stack & Language
- **Language:** JavaScript (ES6+ Modules) across both `client/` and `server/`. Do not introduce TypeScript unless explicitly requested.
- **Frontend:** React.js (Vite) + Tailwind CSS + Lucide React + Zustand + React Router DOM.
- **Backend:** Node.js + Express.js + Prisma ORM + PostgreSQL + Zod + JWT.

## 2. Directory & Naming Conventions
- `client/src/pages/` — PascalCase page components (`HomePage.jsx`, `ProductDetailPage.jsx`).
- `client/src/components/` — PascalCase reusable UI components (`CitySelectorModal.jsx`, `TenureSelector.jsx`).
- `client/src/context/` — Zustand stores (`useAuthStore.js`, `useCartStore.js`, `useCityStore.js`).
- `server/src/controllers/`, `routes/`, `services/`, `middlewares/` — camelCase filenames (`productController.js`, `rentalService.js`).
- All API routes must be prefixed with `/api/v1/`.

## 3. Coding & Architecture Standards
- **API Responses:** Always return `{ success: true, data, pagination? }` on success and `{ success: false, error: { code, message } }` on error.
- **Atomic Inventory:** Any checkout, return, or stock update MUST run inside `prisma.$transaction()` to prevent race conditions.
- **Validation:** Validate all incoming `POST`/`PATCH` request bodies with `zod` before hitting controllers/services.
- **UI Consistency:** Follow color, typography, and component rules in `design.md`. Mobile-first responsive design is mandatory.

## 4. Commands
- **Frontend Dev:** `cd client && npm run dev`
- **Frontend Build:** `cd client && npm run build`
- **Backend Dev:** `cd server && npm run dev`
- **Prisma Migrate:** `cd server && npm run db:migrate`
- **Prisma Seed:** `cd server && npm run db:seed`

## 5. Strict Guardrails (Never Touch / Never Do)
- **Never** commit `.env`, API keys, JWT secrets, or `server/uploads/` contents.
- **Never** edit `server/db/migrations/` manually; always use Prisma CLI.
- **Never** store raw passwords or skip `bcryptjs` hashing.
- **Never** implement features outside `prd.md` MVP scope without updating `status.md` and confirming first.
- Update `status.md` at the end of each completed phase.
