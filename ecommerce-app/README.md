# ShopEase — E-Commerce Web Application

ShopEase is a full-stack e-commerce web application built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **MongoDB / Mongoose**, **NextAuth (Credentials)**, **Zustand**, **React Hook Form**, and **Zod**.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Database & ODM:** MongoDB + Mongoose
- **Authentication:** NextAuth.js (Credentials Provider, JWT sessions)
- **State Management:** Zustand (cart & wishlist persistence + login sync)
- **Forms & Validation:** React Hook Form + Zod
- **PDF Invoices:** jsPDF + jsPDF-AutoTable

---

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

Example `.env.example`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/shopease
NEXTAUTH_SECRET=your_nextauth_secret_here
NEXTAUTH_URL=http://localhost:3000
```

> Make sure MongoDB is running locally (or provide a MongoDB Atlas connection string in `MONGODB_URI`), and use a strong random string for `NEXTAUTH_SECRET`.

### 3. Seed Sample Data & Test Accounts

Run the seed script to populate initial products, a test admin account, and a test customer account (safe to re-run; existing records are preserved):

```bash
npm run seed
```

### 4. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Test Accounts

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@shopease.com` | `Admin@1234` |
| **Customer** | `customer@shopease.com` | `Customer@1234` |

---

## Order Status Transition Rules

Orders use strict server-side status transitions inside a MongoDB transaction (`src/lib/services/orderStatus.ts`):

```text
Placed ──────────▶ Processing ──────────▶ Shipped ──────────▶ Delivered
  │                    │                                          │
  ▼                    ▼                                          ▼
Cancelled          Cancelled                               Return Requested
                                                                  │
                                                                  ▼
                                                               Returned
```

- **Allowed transitions:**
  - `Placed` → `Processing` or `Cancelled`
  - `Processing` → `Shipped` or `Cancelled`
  - `Shipped` → `Delivered`
  - `Delivered` → `Return Requested` (only within **7 days** of `deliveredAt`)
  - `Return Requested` → `Returned`
  - `Cancelled` and `Returned` are terminal states (no further transitions).
- **Cancellation & Return Reasons:** Customers must provide a reason (3–500 characters) when cancelling or requesting a return.
- **Status History:** Every status transition appends an entry `{ status, changedAt, reason }` to `order.statusHistory`.
- **Stock Restoration:** Moving an order to `Cancelled` or `Returned` restores item quantities to `Product.stock` once, guarded by `order.stockRestored` to prevent duplicate restoration.

---

## Revenue Calculation Rules

Revenue is tracked using an immutable ledger model (`RevenueEntry` in `src/models/RevenueEntry.ts`) with a unique `{ order, type }` index:

- **Delivered Order (`SALE`):** When an order transitions to `Delivered`, a `SALE` entry is recorded with `amount = +order.totalAmount` (and COD `paymentStatus` updates to `Paid`).
- **Returned Order (`REFUND`):** When an order transitions to `Returned`, a `REFUND` entry is recorded with `amount = -order.totalAmount`.
- **Cancelled Orders:** Cancelled orders never reach `Delivered`, so no `SALE` or `REFUND` entry is created.
- **Net Revenue:** Calculated as the sum of all `RevenueEntry.amount` values (`SALE` + `REFUND`).
- **Admin Dashboard Summaries:** Today, Yesterday, This Week (Monday–today), and Last Week (previous Monday–Sunday) are computed in `Asia/Kolkata` timezone from `RevenueEntry`.

---

## Key Features & Routes

- **Storefront:** `/`, `/products`, `/products/[id]`, `/cart`, `/wishlist`
- **Authentication:** `/login`, `/register`
- **Customer Protected Routes:** `/checkout` (Cash on Delivery), `/orders`, `/orders/[orderNumber]` (status history, cancel/return with reason, PDF invoice download), `/orders/success`
- **Admin Protected Routes:** `/admin` (stats, daily/weekly revenue, low-stock alerts, recent orders), `/admin/products` (add, edit, stock, activate/deactivate, delete), `/admin/orders` (status management), `/admin/reports` & `/admin/revenue` (revenue reports + CSV export)

---

## Verification Commands

```bash
npx tsc --noEmit
npm run lint
npm run build
```

---

## Screenshots & Deployment

- **Screenshots:** Add screenshots of Home, Products, Product Details + Reviews, Cart, Checkout, Order Details + Invoice, and Admin Dashboard/Products/Orders/Reports in a `screenshots/` folder before final submission if required by your instructor.
- **Deployment:** Deploy to Vercel and configure `MONGODB_URI`, `NEXTAUTH_SECRET`, and `NEXTAUTH_URL` in your Vercel project environment variables.
