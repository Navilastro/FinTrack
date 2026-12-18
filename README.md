# FinTrack - Personal Portfolio & Market Tracker

**GitHub Repository:** https://github.com/Navilastro/FinTrack

FinTrack is a full-stack web application built for my Web Programming final project. It helps users track their cryptocurrency and foreign currency holdings in one dashboard, see live profit/loss calculations, compare values across different base currencies, and follow market rates and financial news. Users can explore the dashboard first in demo mode and sign in when they want to save, edit, or delete their own holdings.

## Features

- **User Authentication:** Register and log in with email and password (`bcrypt` hashing and JWT bearer tokens).
- **Demo Preview Mode:** Browse the dashboard with sample holdings before signing in.
- **Portfolio Management (CRUD):** Add, edit, and delete crypto and forex assets stored in PostgreSQL.
- **Live Market Valuation & Base Currency:** Calculates current values and profit/loss using CoinGecko and Frankfurter rates, with instant conversion between `USD`, `TRY`, `EUR`, `GBP`, `CHF`, and `JPY`.
- **Charts & Filtering:** Asset allocation doughnut chart, investment performance bar chart, real-time table search, and category filters.
- **Markets & News Tabs:** Watchlist of supported crypto/forex pairs and financial news headlines fetched from public RSS feeds.

## Tech Stack

- **Frontend:** React (Vite, JavaScript), Bootstrap 5, Bootstrap Icons, CSS3, Chart.js (`react-chartjs-2`)
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL (`pg` driver with parameterized SQL queries)
- **Security & Utilities:** `bcrypt`, `jsonwebtoken`, `dotenv`, `cors`, `rss-parser`
- **External Data Sources:** CoinGecko API, Frankfurter API, public financial RSS feeds (cached briefly in memory on the backend)

## Prerequisites

- **Node.js** (v20.11 or newer recommended) and `npm`
- **Docker Desktop** (for running PostgreSQL with `compose.yaml`)

## Step-by-Step Setup and Running

### 1. Start PostgreSQL with Docker Compose

From the project root folder, start the PostgreSQL 16 container. `compose.yaml` creates the `fintrack_db` database (`user: fintrack`, `password: fintrack_dev_password`) on port `5432` and initializes the tables using `server/db/init.sql`.

```bash
docker compose up -d
```

### 2. Configure Backend Environment (`server/.env`)

Copy `server/.env.example` to `server/.env`:

```bash
cp server/.env.example server/.env
```

*(On Windows PowerShell: `Copy-Item server/.env.example server/.env`)*

Generate a secure random `JWT_SECRET` (at least 32 characters):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Open `server/.env` and update these values:
- Replace `replace-with-db-password` in `DATABASE_URL` with `fintrack_dev_password`:
  ```env
  DATABASE_URL=postgresql://fintrack:fintrack_dev_password@127.0.0.1:5432/fintrack_db
  ```
- Paste the generated hex string into `JWT_SECRET`.
- Set `SEED_PASSWORD` to a strong password that meets the password rules (at least 8 characters with 1 lowercase letter, 1 uppercase letter, 1 number, and 1 special character, for example `FinTrack@2026`).

### 3. Install Backend Dependencies, Seed Database, and Start Server

```bash
cd server
npm install
npm run seed
npm run dev
```

The backend API will run on `http://localhost:3001`.

**Seeded Demo Account Credentials:**
- **Email:** `fintrack@mail.com`
- **Password:** the `SEED_PASSWORD` value you set in `server/.env`

### 4. Configure Frontend Environment (`client/.env`)

Return to the project root (or open a new terminal) and copy `client/.env.example` to `client/.env`:

```bash
cp client/.env.example client/.env
```

*(On Windows PowerShell: `Copy-Item client/.env.example client/.env`)*

It points to the local Express backend by default (`VITE_API_URL=http://localhost:3001`).

### 5. Install Frontend Dependencies and Start Client

In a second terminal (while the backend is running):

```bash
cd client
npm install
npm run dev
```

Open the URL printed in the terminal (usually `http://localhost:5173`) in your browser.

## Repository Notes

- `node_modules/` directories are excluded from the repository so that `npm install` restores them locally.
