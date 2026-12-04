# 🌿 Stockly

**Inventory Management System built with the MERN stack**

Stockly helps small and medium businesses track products, manage stock levels, record sales, and understand their inventory through a clear dashboard and reports.

> **Status:** 🚧 In development (8-week team project)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Team](#team)
- [Development Workflow](#development-workflow)
- [Roadmap](#roadmap)
- [Definition of Done](#definition-of-done)
- [Final Acceptance Checks](#final-acceptance-checks)
- [Design](#design)

---

## Features

**Authentication & Roles**
- Register with email OTP verification; unverified accounts cannot log in
- Reset passwords using an emailed OTP
- Login and logout with JWT
- API requests are rate-limited; login and OTP endpoints have stricter temporary limits
- Password hashing with bcrypt
- Protected routes and admin-only areas

**Products**
- Create, edit, archive, and restore products
- Search, filters, sorting, and pagination
- Form validation

**Categories & Suppliers**
- Manage categories and suppliers
- Link products to both

**Inventory**
- Stock adjustments
- Full stock movement history
- Low-stock checks and alerts

**Sales & POS**
- Point-of-sale workflow
- Sales list and invoice details
- Insufficient-stock handling
- Sale cancellation with rules

**Dashboard & Reports**
- Statistic cards, low-stock and recent-sales panels
- Charts and inventory valuation
- Date-filtered sales reports

**Notifications & Users**
- Notifications inbox with unread badge
- Admin-only user management

---

## Tech Stack

| Layer      | Technology                                  |
|------------|---------------------------------------------|
| Frontend   | React, Vite, Tailwind CSS, Axios            |
| Backend    | Node.js, Express                            |
| Database   | MongoDB (Mongoose), MongoDB Atlas           |
| Auth       | JWT, bcrypt                                 |
| Deployment | Render (backend), MongoDB Atlas (database)  |

---

## Project Structure

> Planned layout. It may change as the project evolves.

```
Stocky/
├── clients/                # React frontend (Vite + Tailwind)
│   ├── src/
│   │   ├── components/     # Shared UI components
│   │   ├── context/        # AuthContext
│   │   ├── hooks/          # Debounce, pagination, product hooks
│   │   ├── layouts/        # AppLayout, Sidebar, Topbar
│   │   ├── pages/          # Products, Inventory, Sales, Dashboard...
│   │   ├── services/       # Axios client and API service layer
│   │   └── routes/         # Protected and admin routes
│   └── ...
├── server/                 # Node + Express backend
│   ├── src/
│   │   ├── config/         # DB and environment configuration
│   │   ├── models/         # Mongoose models
│   │   ├── controllers/
│   │   ├── services/       # Product, stock, and sales logic
│   │   ├── routes/
│   │   ├── middlewares/    # Auth and error handling
│   │   └── tests/
│   └── ...
└── README.md
```

**Core models:** users, categories, suppliers, products, sales, stock movements, notifications, settings.

---

## Getting Started

### Prerequisites

- Node.js (LTS)
- npm
- A MongoDB instance (local or MongoDB Atlas)

### Installation

```bash
# 1. Clone the repository
git clone <repository-url>
cd Stocky

# 2. Install root, backend, and frontend dependencies
npm install
npm install --prefix server
npm install --prefix clients
```

### Running locally

```bash
# Start backend and frontend together from the repository root
npm run dev

# Or run either app separately from the repository root
npm run server
npm run client
```

### Seed development users

From the repository root, create 10 random non-admin users (or pass a different
positive count):

```bash
npm run seed:users --prefix server -- 10
```

The generated accounts share the password `Stocky123!` by default. Set
`SEED_USER_PASSWORD` in `server/.env` to use a different password. The seeder
does not delete existing data and refuses to run when `NODE_ENV=production`.

To remove only the non-admin users created by this seeder, run:

```bash
npm run destroy:seeded-users --prefix server
```

The cleanup matches the seeder's UUID-based `user-...@example.com` addresses
and also refuses to run when `NODE_ENV=production`.

### Seed a development admin

From the repository root, create a verified admin account:

```bash
npm run seed:admin --prefix server
```

The seeder uses `admin@example.com` by default; set `SEED_ADMIN_EMAIL` in
`server/.env` to choose another email. It generates a strong random password
and prints it once when creating the account. If that admin already exists,
the seeder leaves it unchanged and does not print or reset its password. It
refuses to run when `NODE_ENV=production`.

---

## Environment Variables

Create `server/.env` for backend configuration:

```
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI="mongodb+srv://<user>.mongodb.net/stockly"
ACCESS_TOKEN_SECRET=Secret_Token
REFRESH_TOKEN_SECRET=Secret_Refresh_Token
EMAIL_VERIFICATION_SECRET=Use_a_long_random_secret
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password
SMTP_FROM="Stockly <no-reply@example.com>"
NODE_ENV=development
```

Configure SMTP to deliver registration verification and password reset codes. `EMAIL_VERIFICATION_SECRET` should be a long, random server-only secret; if omitted, the server uses `ACCESS_TOKEN_SECRET` to hash OTP codes. If frontend configuration is added later, keep it in `clients/.env` and expose only non-secret values prefixed with `VITE_`; Vite embeds these values in browser assets.

The API limits each IP to 300 requests per 15 minutes; login and OTP verification allow 10 attempts per 15 minutes, while OTP-sending endpoints allow 5 requests per hour. Excess requests receive HTTP 429 until the applicable window expires. The backend trusts one reverse-proxy hop to determine client IPs; adjust `app.set("trust proxy", 1)` in `server/src/app.js` if your hosting topology differs. These application-level limits help with abusive request patterns but do not replace CDN/WAF protection against volumetric DDoS attacks. The default limiter store is in-memory and is not shared across multiple server instances.

For the Vercel frontend project, set **Root Directory** to `clients`; [`clients/vercel.json`](./clients/vercel.json) proxies `/api/*` requests to the backend project and rewrites other browser routes to the app entry point. Production API requests use this same-origin proxy so authentication cookies are not blocked as third-party cookies; local development can still use `VITE_API_BASE_URL` or the default `http://localhost:5000/api`. Set `UPLOADS_DIR=./uploads` in `server/.env` for local development. On Vercel, add backend settings (including `MONGO_URI`, auth secrets, `CLIENT_URL`, and any SMTP settings) under **Project Settings → Environment Variables**; Vercel does not read the repository's `.env` at runtime. Set `CLIENT_URL` to the frontend's deployed origin (for example, `https://stockly-xi-seven.vercel.app`), without a trailing slash, and redeploy the backend after changing it. The server trims whitespace and trailing slashes, but the origin must still match the browser's frontend origin. Set `UPLOADS_DIR=/tmp/stocky-uploads` there as well for legacy/local files; Vercel's temporary filesystem is not persistent. To keep profile pictures available, connect a **public Vercel Blob store** to the backend project. The server uploads avatars to the `avatars/` path and saves their Blob URLs; Vercel supplies `BLOB_STORE_ID` and OIDC credentials at runtime, or configure `BLOB_READ_WRITE_TOKEN`. Local development continues to save avatars under `UPLOADS_DIR`. Existing profiles pointing to temporary `/uploads/avatars/` files need to upload their picture again because those files are not migrated automatically.

Never commit `.env` files or put database credentials, signing keys, or other secrets in frontend configuration. Share backend secrets through a secure channel.

---

## Team

| Member | Name                | Role                | Responsibility                                                              |
|--------|---------------------|---------------------|-----------------------------------------------------------------------------|
| M1     | Mohamed Abdelnasser | MERN Lead           | Backend, database, authentication, integration, and deployment              |
| M2     | Abdaltwab Sayed     | Frontend Lead       | Routing, layout, shared UI, and API integration                             |
| M3     | 3omda               | Products            | Product screens, forms, search, filters, and pagination                     |
| M4     | Moataz Mohamed      | Dashboard & Reports | Statistics, charts, analytics, notifications, admin users, and presentation |
| M5     | Omar                | Inventory & Sales   | Categories, suppliers, stock, and POS                                       |
| M6     | Mohamed Al-Assal    | QA Tester           | Tests every shared update and reports bugs (no coding)                      |

Each developer is responsible for fixing bugs in their own features.

---

## Development Workflow

- Every task is a **GitHub issue** with one owner, acceptance criteria, and dependencies.
- Work on **feature branches** and open **pull requests**. Keep `main` stable and merge only reviewed changes.
- After every shared push, **M6 tests the change** and reports defects. The responsible developer fixes them, and M6 retests.
- Bug reports include: feature, reproduction steps, expected result, actual result, and a screenshot or video when useful.
- Hold a **short daily check-in** and **demo completed work weekly**.

---

## Roadmap

| Week | Focus                                   | Deliverable                                                |
|------|-----------------------------------------|------------------------------------------------------------|
| 1    | Requirements, diagrams, and setup       | Agreed MVP, diagrams, wireframes, runnable foundations     |
| 2    | Database, authentication, frontend base | Core models, auth, and a navigable frontend shell          |
| 3    | Backend core and feature development    | Core API endpoints and first integrated screens            |
| 4    | Products, inventory, and sales          | Main operational flows connected to the backend            |
| 5    | Dashboard, reports, and integration     | Feature-complete MVP                                       |
| 6    | Testing, bug fixing, and hardening      | Stabilized release candidate                               |
| 7    | Deployment and release verification     | Deployed app with critical journeys verified in production |
| 8    | Final QA, presentation, and handover    | Final project, presentation, and acceptance checks         |

---

## Definition of Done

A feature is complete when:

- UI and API work is finished
- Validation and loading, empty, and error states are handled
- The pull request has been reviewed
- QA finds no unresolved critical issue

---

## Final Acceptance Checks

| Area                | Acceptance evidence                                                               |
|---------------------|-----------------------------------------------------------------------------------|
| Authentication      | Register, login, logout, protected routes, and role restrictions work             |
| Products & inventory| Create, edit, and archive products; adjust stock; inspect stock history           |
| Sales               | Record a sale, view invoice, handle insufficient stock, verify cancellation rules |
| Dashboard & reports | Figures reflect actual data; date filters and empty states behave correctly       |
| Release             | Production URL works in a fresh browser; critical journeys smoke-tested           |

---

## Design

Stockly uses a calm, nature-inspired **"Forest & Clay"** palette.

| Role          | Name           | Hex     |
|---------------|----------------|---------|
| Primary       | Forest         | #3F7D5C |
| Primary hover | Deep Forest    | #2E5E45 |
| Sidebar       | Pine           | #1F3D2E |
| Soft accent   | Sage           | #8FB996 |
| Background    | Mist           | #F6F8F4 |
| Surface       | White          | #FFFFFF |
| Border        | Fern Mist      | #DDE5DA |
| Text          | Charcoal Green | #1F2A24 |
| Muted text    | Stone          | #5F6F65 |
| Warm accent   | Sand           | #E9DFC7 |
| Success       | Leaf           | #4C9A6A |
| Warning       | Amber          | #D9A441 |
| Danger        | Clay Red       | #C65D4E |
| Info          | Lake           | #4F8EA3 |

---

## License

To be decided by the team.
