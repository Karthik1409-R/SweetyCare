# SweetyCare — Blood Glucose Tracker

SweetyCare is a full-stack blood glucose monitoring and health-tracking web application. It enables individuals to securely log daily blood glucose readings across structured meal-time slots, monitor trends through interactive charts, generate date-range reports with CSV export, and manage their personal account settings.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Features](#features)
3. [Prerequisites](#prerequisites)
4. [Project Structure](#project-structure)
5. [Installation](#installation)
6. [Database Setup](#database-setup)
7. [Demo Account](#demo-account)
8. [Environment Setup](#environment-setup)
9. [Run Backend](#run-backend)
10. [Run Frontend](#run-frontend)
11. [Run Tests & Checks](#run-tests--checks)

---

## Project Overview

SweetyCare separates a modern React single-page application (`client/`) from a RESTful Express + PostgreSQL API (`server/`). Authentication is handled using `bcrypt`-hashed passwords and JWT tokens stored in `HttpOnly` cookies, ensuring every user's health records remain private and isolated.

**Tech Stack**
- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, Axios, Recharts, Framer Motion, Lucide Icons, React Hot Toast
- **Backend:** Node.js, Express 5, PostgreSQL (`pg`), JSON Web Tokens (`jsonwebtoken`), `bcrypt`, Zod
- **Testing:** Node.js native test runner (`node --test`), Supertest, ESLint

---

## Features

- **Authentication & Authorization**
  - User registration, sign-in, and sign-out with `bcrypt` password hashing and `HttpOnly` JWT cookies.
  - Protected client routes with toast notifications and post-login redirect preservation.
  - Auth-aware landing page navigation bar with user dropdown menu.
  - Strict per-user database isolation across all API endpoints.
- **Blood Glucose Tracking (Full CRUD)**
  - Add, view, edit (prefilled modal), and delete (with confirmation dialog) readings.
  - Four structured daily time slots: `Morning fasting`, `After breakfast`, `After lunch`, and `After dinner`.
  - Input validation (`40–600 mg/dL` whole numbers) and duplicate prevention per user, date, and time slot (max 4 readings/day).
  - Server-side pagination (`LIMIT`/`OFFSET`, 8 readings per page) with period, date, and time-slot filters sorted newest-first.
- **Dashboard & Interactive Charts**
  - Summary cards for today's count, average glucose, highest reading, and lowest reading (7-day / 30-day toggle).
  - Monthly Recharts line chart with month/year filter selectors and custom tooltips showing date, time slot, and `mg/dL` value.
  - Quick-log slot actions and recent readings table.
- **Reports & Export**
  - Daily, month-to-date, and previous calendar month reports with highest, lowest, average (1 decimal place), total count, chart visualization, and CSV download.
- **Account Settings & Error Handling**
  - Update profile details (name and email) and change password securely in PostgreSQL.
  - Custom responsive 404 Not Found page for unknown routes.

---

## Prerequisites

Ensure the following tools are installed on your machine:

- **Node.js** `v20+` (ES modules & built-in `node --test` support)
- **npm** `v10+`
- **PostgreSQL** `v14+` (running locally or accessible over TCP)

---

## Project Structure

```text
sweety-blood-glucose-tracker/
├── README.md
├── .gitignore
├── client/                         # React + Vite frontend
│   ├── .env.example                # Frontend environment variable template
│   ├── package.json
│   ├── vite.config.js              # Vite config & /api proxy
│   └── src/
│       ├── components/             # Reusable UI, layout, modals, chart, table, pagination
│       ├── context/                # AuthContext provider & hook
│       ├── pages/                  # Landing, Auth, Dashboard, Readings, Reports, Settings, 404
│       ├── services/               # Axios client & API service modules
│       └── utils/                  # Shared label & validation helpers
└── server/                         # Express + PostgreSQL backend
    ├── .env.example                # Backend environment variable template
    ├── package.json
    ├── app.js                      # Express app setup, CORS, routes, error fallbacks
    ├── index.js                    # DB startup verification & HTTP server listener
    ├── config/                     # PostgreSQL connection pool (db.js)
    ├── controllers/                # Auth & readings route handlers
    ├── middleware/                 # JWT authentication guard (requireAuth)
    ├── routes/                     # Express API route definitions
    ├── scripts/                    # Database initialization, verification & demo seed scripts
    ├── tests/                      # Unit & API integration tests (node --test + supertest)
    ├── utils/                      # JWT cookie helpers & report date calculations
    └── validators/                 # Zod request validation schemas
```

---

## Installation

Install dependencies for both the backend and frontend:

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

---

## Database Setup

1. Make sure your PostgreSQL server is running.
2. Configure `server/.env` first (see [Environment Setup](#environment-setup)).
3. Create the database and `users` table:

   ```bash
   cd server
   npm run db:setup
   ```

4. Create the `readings` table in your configured PostgreSQL database (`DB_NAME`):

   ```sql
   CREATE TABLE IF NOT EXISTS readings (
     id SERIAL PRIMARY KEY,
     user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     reading_date DATE NOT NULL,
     time_slot VARCHAR(32) NOT NULL CHECK (
       time_slot IN ('morning_fasting', 'after_breakfast', 'after_lunch', 'after_dinner')
     ),
     value INTEGER NOT NULL CHECK (value >= 40 AND value <= 600),
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
     CONSTRAINT unique_user_reading_slot UNIQUE (user_id, reading_date, time_slot)
   );

   CREATE INDEX IF NOT EXISTS idx_readings_user_date
     ON readings (user_id, reading_date);
   ```

5. Verify the database connection and `users` table insert/read cycle:

   ```bash
   cd server
   npm run db:verify
   ```

---

## Demo Account

After completing the database setup, seed the demo account and its sample readings:

```bash
cd server
npm run seed
```

The seed can be run repeatedly; it updates the same demo user and upserts readings by user, date, and time slot.

**Demo login**
- Email: `demo@sweetycare.com`
- Password: `Demo@123`
- Role: Patient (implicit; the current schema does not persist roles)

Use these public demo credentials only in local or demo environments. The existing schema supports `morning_fasting`, `after_breakfast`, `after_lunch`, and `after_dinner` reading slots, not generic `Before Meal` or `Random` types. The seed uses the supported slots and does not alter the schema.

---

## Environment Setup

Both `server/` and `client/` include `.env.example` templates. Real `.env` files are excluded via `.gitignore` and must never be committed.

### 1. Backend (`server/.env`)

```bash
cp server/.env.example server/.env
```

Edit `server/.env` with your local or production values:

```env
PORT=5001
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173

DB_HOST=localhost
DB_PORT=5432
DB_NAME=sweetycare
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_ADMIN_DATABASE=postgres

JWT_SECRET=your_random_jwt_secret
```

| Variable | Required | Description |
| :--- | :---: | :--- |
| `PORT` | No | Port for the Express server (default: `5001`). |
| `NODE_ENV` | No | Set to `production` in deployed environments to enable `Secure` and `SameSite=None` cookies. |
| `CLIENT_ORIGIN` | Yes (prod) | Allowed frontend origin(s) for CORS (supports a single URL or comma-separated list; default: `http://localhost:5173`). |
| `DB_HOST` | Yes | PostgreSQL host (default: `127.0.0.1`). |
| `DB_PORT` | Yes | PostgreSQL port (for example `5432` or `5433`; `db.js` defaults to `5433`). |
| `DB_NAME` | Yes | Target PostgreSQL database name. |
| `DB_USER` | Yes | PostgreSQL username. |
| `DB_PASSWORD` | Yes | PostgreSQL password. |
| `DB_ADMIN_DATABASE` | No | Maintenance database used by `npm run db:setup` (default: `postgres`). |
| `JWT_SECRET` | Yes | Secret key used to sign and verify JWT session cookies. |

### 2. Frontend (`client/.env`)

```bash
cp client/.env.example client/.env
```

Edit `client/.env`:

```env
VITE_API_URL=http://localhost:5001/api
VITE_SERVER_URL=http://localhost:5001
```

| Variable | Required | Description |
| :--- | :---: | :--- |
| `VITE_API_URL` | Yes | Base URL for Axios API requests (falls back to `/api` if omitted). |
| `VITE_SERVER_URL` | No | Backend server origin used by the Vite dev proxy for `/api` requests (default: `http://localhost:5001`). |

---

## Run Backend

Start the Express API server in development mode with auto-reload (`nodemon`):

```bash
cd server
npm run dev
```

Or run in production mode:

```bash
cd server
npm start
```

The server binds to `0.0.0.0:${PORT}` (default `http://localhost:5001`).

**Health Endpoints**
- `GET /` — API status JSON
- `GET /api/health` — Express liveness check
- `GET /api/health/db` — PostgreSQL connectivity check

---

## Run Frontend

In a separate terminal, start the Vite React development server:

```bash
cd client
npm run dev
```

The frontend runs at `http://localhost:5173`.

To create and preview a production build locally:

```bash
cd client
npm run build
npm run preview
```

---

## Run Tests & Checks

### Backend Unit & Integration Tests

Runs all tests in `server/tests/*.test.js` against PostgreSQL (requires PostgreSQL running and `server/.env` configured):

```bash
cd server
npm test
```

### Frontend Lint & Build Verification

```bash
cd client
npm run lint
npm run build
```

## Notes

### Assumptions

- Users must register and log in to access their glucose readings.
- Each user's glucose readings are private and accessible only to their account.
- Blood glucose readings are stored with timestamps.
- PostgreSQL is used as the primary database.
- Users are responsible for entering accurate glucose readings.

### Future Improvements

- **Email Verification:** Implement email verification to confirm that users register with valid, accessible email addresses. This would include sending a verification link or OTP to the registered email.
- **Doctor Role and Patient Management:** Introduce a dedicated Doctor role that allows doctors to view and monitor reports of patients assigned to them, with appropriate role-based access control.
- **Pagination for Readings API:** Implement server-side pagination for the `GET /readings` endpoint using query parameters such as `?page=1&limit=20`. This would improve performance and make it easier to manage large reading histories.
