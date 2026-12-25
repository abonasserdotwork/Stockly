<div align="center">

<img src="./clients/public/logo-mark.svg" alt="Stockly logo" width="72" />

# Stockly

**Know what's on your shelves.**

An inventory and sales management system for small businesses, built with the MERN stack.<br />
Track products, control stock, record sales, and see what to reorder, in English or Arabic.

[**Live demo**](https://stockly-xi-seven.vercel.app) · [Features](#features) · [Getting started](#getting-started) · [API](#api-reference) · [Deployment](#deployment)

![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite_8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)

</div>

| Light | Dark |
|-------|------|
| ![Stockly home page in the light theme](./docs/screenshots/home-light.webp) | ![Stockly home page in the dark theme](./docs/screenshots/home-dark.webp) |

<details>
<summary>Got lost? Even the 404 page has a cat.</summary>

![404 page with a cat riding a bicycle along a forest road](./docs/screenshots/not-found.webp)

</details>

## Features

- **Dashboard:** product count, inventory value, low-stock items, recent sales, and a 30-day sales trend.
- **Products:** create, edit, archive, and restore, with search, filters, sorting, and pagination.
- **Categories and suppliers:** link them to products. One that is still in use can't be deleted.
- **Inventory:** adjust stock with a reason and browse the full movement history.
- **Sales:** record multi-item sales with discounts, take cash, card, or bank transfer, and print receipts.
- **Reports:** revenue, units sold, average sale, daily trend, and top products for any range up to 366 days.
- **Notifications:** an in-app inbox for low stock, stock changes, sales, and products. Each user chooses which types to receive.
- **Accounts:** email verification, password reset by emailed code, and profile, avatar, email, and password settings.
- **Interface:** English and Arabic with full right-to-left layout, light and dark themes, and responsive pages.
- **Authentication and roles:** email OTP verification, password reset by emailed OTP, JWT login and logout, bcrypt password hashing, protected routes, and admin-only areas. Unverified accounts cannot log in.
- **Rate limiting:** API requests are rate-limited, with stricter temporary limits for login and OTP endpoints.

### Roles

| Action                                                       | User | Admin |
|--------------------------------------------------------------|:----:|:-----:|
| View the dashboard, products, stock, sales, and reports      |  ✅  |  ✅   |
| Record a sale                                                |  ✅  |  ✅   |
| Manage own profile and notification preferences              |  ✅  |  ✅   |
| Create, edit, archive, and restore products                  |      |  ✅   |
| Manage categories and suppliers                              |      |  ✅   |
| Adjust stock                                                 |      |  ✅   |
| Cancel a sale                                                |      |  ✅   |

New accounts are always regular users. See [Create an admin](#3-create-an-admin).

### How stock stays correct

- Every change goes through one service that updates the quantity atomically, so stock can't drop below zero.
- Every change is written to the movement history. If that record can't be saved, the change is undone.
- If any item in a sale fails, the items already deducted are returned and the sale is removed.
- Cancelling a sale returns its items to stock and leaves it out of revenue.

## Tech stack

| Layer    | Technology                                                                                       |
|----------|--------------------------------------------------------------------------------------------------|
| Frontend | React 19, Vite 8, Tailwind CSS 4, React Router, React Hook Form, Zod, Recharts, i18next, Motion   |
| Backend  | Node.js, Express 5, Mongoose, express-validator, Multer, Nodemailer                              |
| Database | MongoDB                                                                                          |
| Auth     | JWT in `HttpOnly` cookies, rotating refresh tokens, bcrypt                                       |
| Hosting  | Vercel, with Vercel Blob for avatars                                                             |

## Getting started

### Prerequisites

- Node.js 20.19+, 22.13+, or 24+
- A MongoDB database, either local or on [MongoDB Atlas](https://www.mongodb.com/atlas)
- An SMTP account, needed to register and to reset passwords

### 1. Install

```bash
git clone https://github.com/abonasserdotwork/Stocky.git
cd Stocky

npm install
npm install --prefix server
npm install --prefix clients
```

### 2. Configure

Create `server/.env`:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://localhost:27017/stockly

API_KEY=choose-any-value
ACCESS_TOKEN_SECRET=long-random-string
REFRESH_TOKEN_SECRET=another-long-random-string
EMAIL_VERIFICATION_SECRET=a-third-long-random-string

SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password
SMTP_FROM="Stockly <no-reply@example.com>"
```

Create `clients/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_API_KEY=choose-any-value
```

The API limits each IP to 300 requests per 15 minutes; login and OTP verification allow 10 attempts per 15 minutes, while OTP-sending endpoints allow 5 requests per hour. Excess requests receive HTTP 429 until the applicable window expires. The backend trusts one reverse-proxy hop to determine client IPs; adjust `app.set("trust proxy", 1)` in `server/src/app.js` if your hosting topology differs. These application-level limits help with abusive request patterns but do not replace CDN/WAF protection against volumetric DDoS attacks. The default limiter store is in-memory and is not shared across multiple server instances.

For the Vercel frontend project, set **Root Directory** to `clients`; [`clients/vercel.json`](./clients/vercel.json) proxies `/api/*` requests to the backend project and rewrites other browser routes to the app entry point. Production API requests use this same-origin proxy so authentication cookies are not blocked as third-party cookies; local development can still use `VITE_API_BASE_URL` or the default `http://localhost:5000/api`. Set `UPLOADS_DIR=./uploads` in `server/.env` for local development. On Vercel, add backend settings (including `MONGO_URI`, auth secrets, `CLIENT_URL`, and any SMTP settings) under **Project Settings → Environment Variables**; Vercel does not read the repository's `.env` at runtime. Set `CLIENT_URL` to the frontend's deployed origin (for example, `https://stockly-xi-seven.vercel.app`), without a trailing slash, and redeploy the backend after changing it. The server trims whitespace and trailing slashes, but the origin must still match the browser's frontend origin. Set `UPLOADS_DIR=/tmp/stocky-uploads` there as well for legacy/local files; Vercel's temporary filesystem is not persistent. To keep profile pictures available, connect a **public Vercel Blob store** to the backend project. The server uploads avatars to the `avatars/` path and saves their Blob URLs; Vercel supplies `BLOB_STORE_ID` and OIDC credentials at runtime, or configure `BLOB_READ_WRITE_TOKEN`. Local development continues to save avatars under `UPLOADS_DIR`. Existing profiles pointing to temporary `/uploads/avatars/` files need to upload their picture again because those files are not migrated automatically.

> [!IMPORTANT]
> `VITE_API_KEY` must match `API_KEY`. Without it, the server answers every request with `401 Invalid API Key`.

To generate a random secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 3. Create an admin

```bash
npm run seed:admin --prefix server
```

This creates a verified admin, `admin@example.com`, and prints its random password **once**. An existing account is left unchanged.

### 4. Run

```bash
npm run dev
```

The app opens at <http://localhost:5173> and the API runs at <http://localhost:5000/api>.

### Scripts

Run these from the repository root.

| Command                                         | What it does                                                     |
|-------------------------------------------------|------------------------------------------------------------------|
| `npm run dev`                                   | Start the frontend and backend together                          |
| `npm run client` / `npm run server`             | Start only one of them                                           |
| `npm run build --prefix clients`                | Build the frontend into `clients/dist`                           |
| `npm run lint --prefix clients`                 | Lint the frontend                                                |
| `npm run seed:admin --prefix server`            | Create an admin                                                  |
| `npm run seed:users --prefix server -- 10`      | Create 10 sample users with the password `Stocky123!`            |
| `npm run destroy:seeded-users --prefix server`  | Delete only the sample users                                     |

The seed and delete scripts refuse to run when `NODE_ENV=production`.

## Environment variables

### Server

| Variable                                                          | Required   | Purpose                                                                             |
|-------------------------------------------------------------------|:----------:|-------------------------------------------------------------------------------------|
| `API_KEY`                                                         | Yes        | Expected in the `x-api-key` header of every API request                             |
| `ACCESS_TOKEN_SECRET`                                             | Yes        | Signs 15-minute access tokens                                                       |
| `REFRESH_TOKEN_SECRET`                                            | Yes        | Signs 30-day refresh tokens                                                         |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`   | For email  | Send verification and reset codes. All five are needed                              |
| `SMTP_SECURE`                                                     | No         | `true` for implicit TLS, usually port 465                                           |
| `MONGO_URI`                                                       | Production | Defaults to `mongodb://localhost:27017/stockly`                                     |
| `CLIENT_URL`                                                      | Production | Frontend origin allowed by CORS. Defaults to `http://localhost:5173`                |
| `EMAIL_VERIFICATION_SECRET`                                       | No         | Protects emailed codes. Falls back to `ACCESS_TOKEN_SECRET`                         |
| `PORT`                                                            | No         | Defaults to `5000`                                                                  |
| `UPLOADS_DIR`                                                     | No         | Local avatar folder. Defaults to `server/uploads`                                   |
| `BLOB_READ_WRITE_TOKEN`                                           | No         | Vercel Blob access, when the store isn't connected to the project                   |
| `SEED_ADMIN_EMAIL`, `SEED_USER_PASSWORD`                          | No         | Override the seed script defaults                                                   |

### Client

| Variable            | Required   | Purpose                                              |
|---------------------|:----------:|------------------------------------------------------|
| `VITE_API_KEY`      | Yes        | Same value as the server's `API_KEY`                 |
| `VITE_API_BASE_URL` | Production | API address. Defaults to `http://localhost:5000/api` |

Never commit `.env` files. Vite puts every `VITE_` value in the public bundle, so treat the API key as an identifier, not a secret. Sign-in and roles are what protect the data.

## API reference

All routes start with `/api` and need the `x-api-key` header. Every route except health and the public auth routes also needs a signed-in user. 🔒 marks admin-only routes.

| Resource      | Endpoints                                                                                                                                                      |
|---------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Health        | `GET /health`                                                                                                                                                  |
| Auth (public) | `POST /auth/register`, `/verify-email`, `/resend-verification`, `/forgot-password`, `/reset-password`, `/login`, `/refresh`, `/logout`                          |
| Current user  | `GET /auth/me`                                                                                                                                                 |
| Profile       | `PATCH /profile` · `PATCH /profile/password` · `POST /profile/email/request` · `POST /profile/email/verify` · `POST` `DELETE /profile/avatar` · `GET` `PATCH /profile/notifications` |
| Dashboard     | `GET /dashboard/overview`                                                                                                                                      |
| Products      | `GET /products` · `GET /products/:id` · 🔒 `POST /products` · 🔒 `PUT /products/:id` · 🔒 `PATCH /products/:id/archive` · 🔒 `PATCH /products/:id/restore`       |
| Categories    | `GET /categories` · 🔒 `POST /categories` · 🔒 `PUT` `DELETE /categories/:id`                                                                                   |
| Suppliers     | `GET /suppliers` · 🔒 `POST /suppliers` · 🔒 `PUT` `DELETE /suppliers/:id`                                                                                      |
| Stock         | `GET /stock/movements` · 🔒 `POST /stock/adjust`                                                                                                                |
| Sales         | `GET /sales` · `POST /sales` · 🔒 `PATCH /sales/:id/cancel`                                                                                                     |
| Reports       | `GET /reports/sales?from=YYYY-MM-DD&to=YYYY-MM-DD`                                                                                                             |
| Notifications | `GET /notifications` · `PATCH /notifications/:id/read` · `PATCH /notifications/read-all`                                                                       |

Products, stock movements, sales, and reports accept `page` and `limit` (up to 100). Dashboard and report days are in UTC.

## Project structure

```
Stocky/
├── clients/                  # React frontend
│   ├── public/               # Logos and images
│   └── src/
│       ├── components/       # ui/ (shared) and sections/ (per feature)
│       ├── context/          # Auth, theme, and language
│       ├── hooks/            # Data and utility hooks
│       ├── layouts/          # Public and dashboard shells, route table
│       ├── pages/            # home, auth, dashboard, not-found
│       ├── routes/           # Protected route guard
│       ├── schemas/          # Zod form schemas
│       ├── services/         # Axios client and API calls
│       └── utils/
├── server/                   # Express API
│   └── src/
│       ├── config/           # Database connection
│       ├── controllers/      # Request handlers
│       ├── middlewares/      # Auth, validation, and errors
│       ├── models/           # Mongoose models
│       ├── routes/
│       ├── seeders/
│       ├── services/         # Stock and notification logic
│       ├── utils/            # Email codes and file storage
│       └── validators/       # Request rules
└── docs/screenshots/
```

## Deployment

The frontend and backend are two separate Vercel projects from this repository.

**Backend**
1. Set **Root Directory** to `server`.
2. Add the [server variables](#server) under **Settings → Environment Variables**. Vercel doesn't read local `.env` files.
3. Set `CLIENT_URL` to the exact frontend origin, for example `https://stockly-xi-seven.vercel.app`.
4. Connect a **public Vercel Blob store**. Vercel's own disk is temporary, so avatars would be lost without it.

**Frontend**
1. Set **Root Directory** to `clients`. [`vercel.json`](./clients/vercel.json) already makes page refreshes work.
2. Set `VITE_API_BASE_URL` to the backend address ending in `/api`, and `VITE_API_KEY` to match the backend.

Redeploy a project after changing its variables.

**First production admin:** the seed script is blocked in production. Register normally, then set `isAdmin: true` on that user in MongoDB.

**Signed out after every refresh?** Two `vercel.app` addresses count as different sites, and some browsers block cookies between them. Put both projects under one custom domain, such as `app.example.com` and `api.example.com`.

## Design

Stockly uses a calm, nature-inspired palette called **Forest & Clay**.

| Role          | Name           | Hex       | Role        | Name     | Hex       |
|---------------|----------------|-----------|-------------|----------|-----------|
| Primary       | Forest         | `#3F7D5C` | Text        | Charcoal Green | `#1F2A24` |
| Primary hover | Deep Forest    | `#2E5E45` | Muted text  | Stone    | `#5F6F65` |
| Sidebar       | Pine           | `#1F3D2E` | Warm accent | Sand     | `#E9DFC7` |
| Soft accent   | Sage           | `#8FB996` | Success     | Leaf     | `#4C9A6A` |
| Background    | Mist           | `#F6F8F4` | Warning     | Amber    | `#D9A441` |
| Surface       | White          | `#FFFFFF` | Danger      | Clay Red | `#C65D4E` |
| Border        | Fern Mist      | `#DDE5DA` | Info        | Lake     | `#4F8EA3` |

## Team

| Name                | Role                | Worked on                                                      |
|---------------------|---------------------|----------------------------------------------------------------|
| Mohamed Abdelnasser | MERN Lead           | Backend, database, authentication, integration, and deployment |
| Abdaltwab Sayed     | Frontend Lead       | Routing, layout, shared UI, and API integration                |
| 3omda               | Products            | Product screens, forms, search, filters, and pagination        |
| Moataz Mohamed      | Dashboard & Reports | Statistics, charts, analytics, and notifications               |
| Omar                | Inventory & Sales   | Categories, suppliers, stock, and sales                        |
| Mohamed Al-Assal    | QA                  | Testing and bug reports                                        |

Built as a team project for DEPI, the Digital Egypt Pioneers Initiative.

## Contributing

1. Open an issue describing the bug or idea. For bugs, include the steps, expected result, and actual result.
2. Create a branch from `main` and keep the change focused.
3. Run `npm run lint --prefix clients` and `npm run build --prefix clients`.
4. Open a pull request.
