# SweetyCare — Blood Glucose Tracker

A full-stack blood glucose tracking application built with React, Vite, Tailwind CSS, Recharts, Framer Motion, Express, and PostgreSQL.

## Prerequisites

- **Node.js** (v20+ recommended; uses ES modules and `node --test`)
- **npm**
- **PostgreSQL** (running locally or accessible over TCP)

## Project Structure

```text
sweety-blood-glucose-tracker/
├── client/   # React + Vite frontend
└── server/   # Express + PostgreSQL REST API
```

## 1. Install Dependencies

Install dependencies for both the backend and frontend:

```bash
cd server && npm install
cd ../client && npm install
```

## 2. Configure Environment Variables

Create `server/.env` with your PostgreSQL and JWT settings:

```env
PORT=5001
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=your_db_name
DB_USER=postgres
DB_PASSWORD=your_postgres_password
JWT_SECRET=your_long_random_secret
CLIENT_ORIGIN=http://localhost:5173
```

> **Note:** Set `DB_PORT` explicitly in `server/.env` to match your PostgreSQL instance (for example `5432` or `5433`).

## 3. Set Up the Database

1. Ensure PostgreSQL is running, then initialize the database and `users` table:

   ```bash
   cd server
   npm run db:setup
   ```

2. Create the `readings` table in your target database (if it is not already present):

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

3. Verify the database connection and user table:

   ```bash
   cd server
   npm run db:verify
   ```

## 4. Run the Server

Start the Express API server (defaults to `http://localhost:5001`):

```bash
cd server
npm run dev
```

For production mode without `nodemon`:

```bash
cd server
npm start
```

Health check endpoints:
- `GET /api/health` — confirms the Express server is running
- `GET /api/health/db` — confirms the PostgreSQL connection

## 5. Run the Client

In a separate terminal, start the Vite development server (defaults to `http://localhost:5173` and proxies `/api` requests to `http://localhost:5001`):

```bash
cd client
npm run dev
```

To build and preview the production client bundle:

```bash
cd client
npm run build
npm run preview
```

## 6. Run Tests and Checks

### Backend tests (`node --test` + `supertest`)

Runs unit tests and PostgreSQL integration tests (requires PostgreSQL running and `server/.env` configured):

```bash
cd server
npm test
```

### Frontend lint & production build check

```bash
cd client
npm run lint
npm run build
```
