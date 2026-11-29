# RentEase – Product Requirements Document (PRD)

## 1. Overview & Vision
**RentEase** is a responsive web-based furniture and appliance rental platform inspired by [Rentomojo](https://www.rentomojo.com/). It enables students and working professionals who relocate frequently to rent essential furniture and home appliances on flexible monthly plans—eliminating high upfront purchase costs, relocation headaches, and maintenance burdens.

---

## 2. Target Users
1. **Students & Young Professionals (Renters):** Seeking affordable, flexible, hassle-free furnishing with free relocation and maintenance.
2. **Operations / Admin Team:** Managing city-scoped inventory, serial-tracked assets, KYC verification, delivery/pickup logistics, maintenance tickets, and damage/deposit settlements.
3. *(Future / Extensible)* **Third-Party Vendors:** External furniture/appliance providers listing inventory under RentEase's quality standards.

---

## 3. Core Objectives & KPIs
### Primary Objectives
- Provide affordable monthly rental plans with lower rates for longer tenures (`3`, `6`, `12`, `24` months).
- Simplify discovery, KYC, delivery scheduling, and maintenance requests.
- Ensure transparent, refundable security deposits.

### Key Performance Indicators (KPIs)
- Number of active rentals
- Monthly Recurring Revenue (MRR)
- Product utilization rate (rented units / total city stock)
- Customer retention & tenure extension rate
- Maintenance request resolution time (SLA)

---

## 4. Scope of Work
### In-Scope (MVP)
- **City-First Storefront:** City selector scoping product availability, delivery SLA, and stock.
- **Product Catalog:** Browse by category—**Furniture** (Beds, Sofas, Tables/Desks, Wardrobes) and **Appliances** (Fridges, Washing Machines, TVs, Microwaves).
- **Dynamic Tenure Pricing:** Interactive tenure selector (`3`, `6`, `12`, `24` months) calculating monthly rent, refundable security deposit, and delivery timeline.
- **Cart & Checkout (Payment-Ready):** Simulated payment checkout for 1st month rent + security deposit, delivery address, and preferred delivery date/slot.
- **KYC Verification Flow:** Upload ID proof (Aadhaar/PAN/Passport) and student/work proof; Admin approval queue.
- **Customer Portal ("My Rentals"):** View active rentals, request maintenance (with photo upload), schedule return/pickup or tenure extension, and view rental/payment history.
- **Admin Dashboard:** Manage cities/service areas, catalog & tenure pricing, unit inventory, orders & KYC approvals, delivery/pickup schedules, maintenance tickets, and return inspections/deposit refunds.

### Out of Scope (MVP)
- Native iOS/Android mobile apps
- Cross-border rentals
- AI-based dynamic pricing
- Second-hand resale marketplace
- Live production payment gateway charges (simulated/payment-ready in MVP)

---

## 5. High-Level User Flow
1. **Select City** → User picks their city (e.g., Bengaluru, Mumbai, Delhi-NCR, Hyderabad, Pune).
2. **Browse & Configure** → User explores Furniture/Appliances, selects tenure (`3`/`6`/`12`/`24` mo), views monthly rent + refundable deposit.
3. **Cart & Checkout** → User adds items, enters delivery address, selects delivery date & slot, completes simulated payment.
4. **KYC Verification** → User submits ID & student/work proof; Admin reviews and approves.
5. **Delivery & Active Tenure** → Item delivered & installed; user manages subscription, raises maintenance tickets, or requests relocation/extension.
6. **Return & Deposit Refund** → User schedules return pickup; Admin inspects item condition and settles refundable security deposit.

---

## 6. Non-Functional Requirements
- **Performance:** Initial page load under 3 seconds; snappy client-side SPA navigation.
- **Security:** JWT-based authentication, bcrypt password hashing, role-based access control (`USER`, `ADMIN`), protected KYC documents.
- **Reliability:** Atomic inventory allocation using PostgreSQL transactions to prevent double-booking.
- **Usability:** Clean, mobile-first responsive UI with clear pricing breakdowns.
- **Scalability:** City-partitioned inventory and optional `vendorId` foreign keys to support multi-city and multi-vendor expansion.
