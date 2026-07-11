# Industrial IoT Monitoring Dashboard

Real-time industrial sensor monitoring built with Next.js, PostgreSQL, Drizzle ORM, and Tailwind CSS.


Live Demo: https://industrial-iot-monitoring-dashboard-production.up.railway.app/

## Features

- **Live sensor stream** — Temperature, pressure, and vibration data via WebSocket
- **Rolling charts** — 1m / 5m / 15m time windows with Recharts
- **Threshold alerts** — Visual banners and persistent alert log
- **Anomaly detection** — Z-score based statistical detection (no ML)
- **Historical view** — Query by date range and export CSV

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Database | PostgreSQL + Drizzle ORM |
| Styling | Tailwind CSS v4 (glassmorphism) |
| Charts | Recharts |
| WebSocket | `ws` with custom server |

## Prerequisites

- Node.js 20+
- PostgreSQL running locally

## Setup

```bash
# Install dependencies
npm install

# Create database
createdb -U postgres iot_dashboard

# Copy environment variables
cp .env.example .env.local

# Push schema and seed thresholds
npm run db:push
npm run db:seed

# Start dev server (Next.js + WebSocket)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the live dashboard.

## Environment Variables

```
DATABASE_URL=postgresql://postgres:PASSWORD@HOST:PORT/railway
```

## Railway Deployment

Railway injects env vars directly — **do not** rely on `.env.local` in production.

1. Set `DATABASE_URL` in Railway **Variables** (use the Postgres service connection URL)
2. Push and redeploy — Railway runs `npm run build` then `npm start`
3. Run schema once locally against Railway: `npm run db:push && npm run db:seed`

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start custom server with WebSocket |
| `npm run build` | Build Next.js for production |
| `npm run start` | Start production server |
| `npm run db:push` | Push Drizzle schema to database |
| `npm run db:seed` | Seed default sensor thresholds |

## Architecture

```
Browser ←WebSocket→ server.ts ←→ PostgreSQL
                         ↓
                   Sensor Simulator
                         ↓
              Z-Score Anomaly + Threshold Alerts
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/readings?sensor=&from=&to=` | Historical readings |
| GET | `/api/readings/export?sensor=&from=&to=` | CSV export |
| GET | `/api/alerts?limit=50` | Alert log |
| GET/PUT | `/api/thresholds` | Read/update thresholds |
| WS | `/api/ws` | Live sensor stream |

## Default Thresholds

| Sensor | Min | Max | Unit |
|--------|-----|-----|------|
| Temperature | 20 | 85 | °C |
| Pressure | 1.0 | 4.5 | bar |
| Vibration | 0 | 8 | mm/s |
