# LogPulse — Distributed Log Processing & Monitoring System

A production-style, full-stack observability platform where multiple microservices send structured logs to a centralized backend. Logs are ingested via a queue, processed asynchronously, stored in MongoDB, and visualized through a real-time React dashboard with alerts, charts, and full-text search.

Built to demonstrate real-world distributed systems concepts: message queues, background workers, cron-based alerting, aggregation pipelines, and modern frontend data visualization.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Folder Structure](#folder-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [1. Clone the Repository](#1-clone-the-repository)
  - [2. Backend Setup](#2-backend-setup)
  - [3. Frontend Setup](#3-frontend-setup)
  - [4. Simulator Setup](#4-simulator-setup)
  - [5. Running Everything Locally](#5-running-everything-locally)
- [Environment Variables Reference](#environment-variables-reference)
- [API Reference](#api-reference)
- [Alert Rules](#alert-rules)
- [Deployment Guide](#deployment-guide)
  - [MongoDB Atlas (Database)](#mongodb-atlas-database)
  - [Redis Cloud (Queue)](#redis-cloud-queue)
  - [Render (Backend)](#render-backend)
  - [Vercel (Frontend)](#vercel-frontend)
- [Future Improvements](#future-improvements)
- [Resume Description](#resume-description)
- [Interview Talking Points](#interview-talking-points)

---

## Features

**Backend**
- RESTful API with Express.js for log ingestion, querying, stats, and alerts
- Asynchronous log processing via Redis + BullMQ job queue
- BullMQ worker with concurrency of 5, retry logic, and exponential backoff
- MongoDB aggregation pipelines for real-time stats (by level, service, timeline)
- Cron-based alert scanner that detects error spikes and repeated failures
- Auto-resolution of alerts when conditions clear
- Rate limiting, CORS, validation middleware, and centralized error handling

**Frontend**
- Dark-themed React dashboard with responsive Tailwind CSS
- Dashboard page with stat cards, area charts, pie charts, and bar charts
- Logs Explorer with full-text search, multi-field filtering, and pagination
- Alerts page with Active/Resolved tab filtering
- Per-service detail pages with service-scoped stats and log tables
- Auto-refresh polling (30-second intervals)
- Reusable component architecture

**Simulator**
- Three independent service simulators (auth, payment, notification)
- Realistic log messages with weighted severity distribution
- Periodic error bursts to trigger alert rules
- Configurable through environment variables

---

## Tech Stack

| Layer        | Technology                                      |
|-------------|------------------------------------------------|
| Frontend    | React 18, Vite, TailwindCSS, React Router, Axios, Recharts |
| Backend     | Node.js, Express.js                             |
| Database    | MongoDB Atlas (Mongoose ODM)                    |
| Queue       | Redis + BullMQ                                  |
| Scheduling  | node-cron                                       |
| Simulator   | Node.js + Axios                                 |

---

## Architecture

```
┌─────────────────┐     POST /api/logs      ┌──────────────────────────────────────┐
│   Simulator      │ ────────────────────►  │          Express Backend              │
│                  │                         │                                      │
│  auth-service    │                         │  ┌──────────┐    ┌───────────────┐  │
│  payment-service │                         │  │ Validate  │───►│ BullMQ Queue  │  │
│  notif-service   │                         │  └──────────┘    │ (Redis)       │  │
└─────────────────┘                         │                   └───────┬───────┘  │
                                            │                           │          │
                                            │                   ┌───────▼───────┐  │
                                            │                   │ BullMQ Worker │  │
                                            │                   │ (concurrency 5│  │
                                            │                   │  3 retries)   │  │
                                            │                   └───────┬───────┘  │
                                            │                           │          │
                                            │                   ┌───────▼───────┐  │
                                            │                   │   MongoDB     │  │
                                            │                   │   Atlas       │  │
                                            │                   └───────┬───────┘  │
                                            │                           │          │
                                            │   ┌─────────────┐        │          │
                                            │   │  node-cron   │── reads ┘          │
                                            │   │  (every 2m)  │                   │
                                            │   │  Alert Rules │──► Alert.create   │
                                            │   └─────────────┘                    │
                                            └──────────────────────────────────────┘
                                                         │
                                                   GET /api/*
                                                         │
                                            ┌────────────▼─────────────┐
                                            │    React Dashboard       │
                                            │                          │
                                            │  Dashboard  │  Logs      │
                                            │  Alerts     │  Services  │
                                            └──────────────────────────┘
```

**Data flow:**
1. Simulator services generate random logs and POST them to the backend
2. Backend validates each log and pushes it onto the BullMQ Redis queue
3. Worker picks up jobs (5 concurrently) and writes log documents to MongoDB
4. Every 2 minutes, the cron-based alert scanner runs aggregation queries to detect error spikes and repeated errors
5. React dashboard polls the API every 30 seconds to display stats, charts, logs, and alerts

---

## Folder Structure

```
distributed-log-system/
│
├── backend/                          # Express.js API server
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── server.js                 # Entry — connect DB, Redis, start worker + cron
│       ├── app.js                    # Express app — middleware + routes
│       ├── config/
│       │   ├── env.js                # Centralized env var loader
│       │   ├── db.js                 # MongoDB/Mongoose connection
│       │   └── redis.js              # ioredis connection factory
│       ├── models/
│       │   ├── Log.js                # Log schema + indexes
│       │   └── Alert.js              # Alert schema + indexes
│       ├── routes/
│       │   ├── logRoutes.js          # /api/logs
│       │   ├── statsRoutes.js        # /api/stats/*
│       │   ├── alertRoutes.js        # /api/alerts
│       │   └── healthRoutes.js       # /api/health
│       ├── controllers/
│       │   ├── logController.js
│       │   ├── statsController.js
│       │   └── alertController.js
│       ├── services/
│       │   ├── logService.js         # Query builder + pagination
│       │   ├── statsService.js       # Aggregation pipelines
│       │   └── alertService.js       # Alert rules + resolution
│       ├── queues/
│       │   └── logQueue.js           # BullMQ queue instance
│       ├── workers/
│       │   └── logWorker.js          # BullMQ worker (saves to DB)
│       ├── jobs/
│       │   └── alertScanner.js       # Cron job (every 2 min)
│       ├── middleware/
│       │   ├── errorHandler.js
│       │   ├── notFound.js
│       │   └── rateLimiter.js
│       └── utils/
│           ├── logger.js
│           ├── apiResponse.js
│           └── validateLog.js
│
├── frontend/                         # React + Vite dashboard
│   ├── package.json
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── api/
│       │   └── client.js            # Axios instance
│       ├── hooks/
│       │   ├── useLogs.js
│       │   ├── useStats.js
│       │   └── useAlerts.js
│       ├── pages/
│       │   ├── DashboardPage.jsx
│       │   ├── LogsPage.jsx
│       │   ├── AlertsPage.jsx
│       │   └── ServiceDetailsPage.jsx
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── Sidebar.jsx
│       │   ├── StatCard.jsx
│       │   ├── FilterBar.jsx
│       │   ├── LogTable.jsx
│       │   ├── AlertList.jsx
│       │   ├── LoadingState.jsx
│       │   ├── EmptyState.jsx
│       │   └── charts/
│       │       ├── TimelineChart.jsx
│       │       ├── LogsByLevelChart.jsx
│       │       └── LogsByServiceChart.jsx
│       └── utils/
│           ├── formatters.js
│           └── queryParams.js
│
├── simulator/                        # Log generator scripts
│   ├── package.json
│   ├── .env.example
│   ├── index.js
│   ├── services/
│   │   ├── authService.js
│   │   ├── paymentService.js
│   │   └── notificationService.js
│   └── utils/
│       ├── sendLog.js
│       └── random.js
│
└── README.md
```

---

## Getting Started

### Prerequisites

Make sure the following are installed on your machine:

| Tool     | Version  | Purpose              |
|----------|----------|----------------------|
| Node.js  | >= 18.x  | Runtime              |
| npm      | >= 9.x   | Package manager      |
| Redis    | >= 7.x   | Queue backend        |
| Git      | >= 2.x   | Version control      |

You also need:
- A **MongoDB Atlas** account (free tier) — [https://cloud.mongodb.com](https://cloud.mongodb.com)
- A **Redis** instance running locally or on Redis Cloud (free tier) — [https://redis.com/try-free](https://redis.com/try-free)

> **Windows users**: Install Redis via WSL, Docker, or use [Memurai](https://www.memurai.com/) as a Windows-native alternative. Alternatively, use Redis Cloud's free tier to skip local installation entirely.

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/distributed-log-system.git
cd distributed-log-system
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create the environment file:

```bash
cp .env.example .env
```

Edit `.env` with your actual values:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/distributed-logs
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_PASSWORD=
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

You should see:

```
[INFO] MongoDB connected: cluster0-shard-00-02.xxxxx.mongodb.net
[INFO] Redis connected: 127.0.0.1:6379
[INFO] BullMQ log worker started (concurrency: 5)
[INFO] Alert scanner cron job started (every 2 minutes)
[INFO] Server running on port 5000 (development)
```

Verify with:

```bash
curl http://localhost:5000/api/health
```

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
```

Create the environment file:

```bash
cp .env.example .env
```

The default `.env` should work out of the box:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### 4. Simulator Setup

Open a new terminal:

```bash
cd simulator
npm install
```

Create the environment file:

```bash
cp .env.example .env
```

The default should work:

```env
API_URL=http://localhost:5000/api
```

Start the simulator:

```bash
npm start
```

You should see colored log output:

```
===========================================
  Log Simulator — Distributed Log System
===========================================
  API URL: http://localhost:5000/api
  Services: auth, payment, notification
  Error bursts: every 3 minutes
===========================================

[INFO] auth-service → User login successful
[WARN] payment-service → Slow response from payment gateway
[ERROR] notification-service → SMS delivery failed
```

### 5. Running Everything Locally

You need **3 terminal windows** running simultaneously:

| Terminal | Command              | What it does                    |
|----------|---------------------|---------------------------------|
| 1        | `cd backend && npm run dev`   | Starts API + worker + cron     |
| 2        | `cd frontend && npm run dev`  | Starts React dev server        |
| 3        | `cd simulator && npm start`   | Generates and sends logs       |

After ~30 seconds:
- Dashboard shows stats cards populating
- Charts begin rendering log volume data
- After ~30s, the first error burst fires (12 rapid errors)
- After ~2 minutes, the alert scanner detects the spike
- Active alerts appear on the Dashboard and Alerts page

---

## Environment Variables Reference

### Backend (`backend/.env`)

| Variable        | Required | Default                  | Description                         |
|----------------|----------|--------------------------|-------------------------------------|
| `PORT`         | No       | `5000`                   | Server port                         |
| `NODE_ENV`     | No       | `development`            | Environment mode                    |
| `MONGODB_URI`  | **Yes**  | —                        | MongoDB Atlas connection string     |
| `REDIS_HOST`   | No       | `127.0.0.1`              | Redis hostname                      |
| `REDIS_PORT`   | No       | `6379`                   | Redis port                          |
| `REDIS_PASSWORD`| No      | —                        | Redis password (if using Redis Cloud)|
| `FRONTEND_URL` | No       | `http://localhost:5173`  | CORS allowed origin                 |

### Frontend (`frontend/.env`)

| Variable        | Required | Default                         | Description            |
|----------------|----------|---------------------------------|------------------------|
| `VITE_API_URL` | No       | `http://localhost:5000/api`     | Backend API base URL   |

### Simulator (`simulator/.env`)

| Variable   | Required | Default                         | Description            |
|-----------|----------|---------------------------------|------------------------|
| `API_URL` | No       | `http://localhost:5000/api`     | Backend API base URL   |

---

## API Reference

All endpoints return consistent JSON:

```json
// Success
{ "success": true, "data": { ... }, "message": "..." }

// Error
{ "success": false, "error": "...", "details": [...] }
```

### Log Ingestion

| Method | Endpoint            | Description                          |
|--------|---------------------|--------------------------------------|
| POST   | `/api/logs`         | Ingest a single log (returns 202)    |
| POST   | `/api/logs/batch`   | Ingest up to 100 logs (returns 202)  |

### Log Querying

| Method | Endpoint      | Query Params                                                                         |
|--------|---------------|--------------------------------------------------------------------------------------|
| GET    | `/api/logs`   | `serviceName`, `level`, `environment`, `search`, `traceId`, `startDate`, `endDate`, `page`, `limit` |

### Stats

| Method | Endpoint               | Description                              |
|--------|------------------------|------------------------------------------|
| GET    | `/api/stats/overview`  | Total logs, errors, warnings, services   |
| GET    | `/api/stats/levels`    | Logs grouped by severity level           |
| GET    | `/api/stats/services`  | Logs grouped by service (with error count)|
| GET    | `/api/stats/timeline`  | Hourly log volume (query: `hours`, `level`)|

### Alerts

| Method | Endpoint              | Description                              |
|--------|-----------------------|------------------------------------------|
| GET    | `/api/alerts`         | All alerts (query: `status`, `serviceName`, `page`, `limit`) |
| GET    | `/api/alerts/active`  | Active alerts only (limit 20)            |

### System

| Method | Endpoint        | Description                              |
|--------|-----------------|------------------------------------------|
| GET    | `/api/health`   | Health check with MongoDB + Redis status |

---

## Alert Rules

The alert scanner runs every **2 minutes** via `node-cron` and evaluates two rules:

### Rule 1 — Error Spike

| Parameter | Value |
|-----------|-------|
| Condition | A single service has **more than 10 ERROR logs** in the last 5 minutes |
| Alert Type | `ERROR_SPIKE` |
| Severity | `CRITICAL` |
| Example | "auth-service has 15 ERROR logs in the last 5 minutes" |

### Rule 2 — Repeated Error

| Parameter | Value |
|-----------|-------|
| Condition | The **same error message** appears more than 5 times in the last 10 minutes |
| Alert Type | `REPEATED_ERROR` |
| Severity | `ERROR` |
| Example | "Repeated: 'Failed to verify JWT token' (8 times in 10 min)" |

### Alert Lifecycle

1. **Detection**: Aggregation query finds threshold violation
2. **Deduplication**: If an ACTIVE alert exists for the same service + type, it gets updated (count + timestamp refreshed) instead of creating a duplicate
3. **Resolution**: On each scan, ACTIVE alerts are re-checked. If the condition is no longer true, the alert status is set to `RESOLVED`

---

## Deployment Guide

### MongoDB Atlas (Database)

1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com) and create a free account
2. Create a new cluster (M0 free tier)
3. Under **Database Access**, create a database user with read/write permissions
4. Under **Network Access**, add `0.0.0.0/0` to allow access from anywhere (or whitelist specific IPs)
5. Click **Connect** → **Connect your application** → copy the connection string
6. Replace `<password>` with your database user password
7. Use this as your `MONGODB_URI` environment variable

### Redis Cloud (Queue)

1. Go to [https://redis.com/try-free](https://redis.com/try-free) and create a free account
2. Create a new database (free tier, 30MB)
3. From the database dashboard, note the:
   - **Public endpoint** (e.g., `redis-12345.c1.us-east-1-2.ec2.cloud.redislabs.com:12345`)
   - **Default user password**
4. Set your environment variables:
   ```env
   REDIS_HOST=redis-12345.c1.us-east-1-2.ec2.cloud.redislabs.com
   REDIS_PORT=12345
   REDIS_PASSWORD=your-redis-password
   ```

### Render (Backend)

1. Go to [https://render.com](https://render.com) and connect your GitHub repository
2. Create a new **Web Service**
3. Configure:
   - **Root directory**: `backend`
   - **Build command**: `npm install`
   - **Start command**: `node src/server.js`
   - **Environment**: Node
4. Add all environment variables from the [Backend section](#backend-backendenv)
5. Set `FRONTEND_URL` to your Vercel frontend URL (after deploying frontend)
6. Deploy

### Vercel (Frontend)

1. Go to [https://vercel.com](https://vercel.com) and import your GitHub repository
2. Configure:
   - **Root directory**: `frontend`
   - **Framework preset**: Vite
   - **Build command**: `npm run build`
   - **Output directory**: `dist`
3. Add environment variable:
   ```
   VITE_API_URL=https://your-backend.onrender.com/api
   ```
4. Deploy

### Post-Deployment Checklist

- [ ] Backend health check returns OK: `curl https://your-backend.onrender.com/api/health`
- [ ] Frontend loads and shows dashboard
- [ ] Run simulator locally pointing to deployed backend:
  ```
  API_URL=https://your-backend.onrender.com/api npm start
  ```
- [ ] Logs appear in the dashboard
- [ ] Alerts trigger after error bursts

---

## Future Improvements

- **WebSocket/SSE** for real-time log streaming instead of polling
- **Log retention policies** with TTL indexes to auto-delete old logs
- **User authentication** with JWT for dashboard access control
- **Role-based access** (admin vs. read-only viewers)
- **Custom alert rules** configurable through the UI
- **Email/Slack notifications** when critical alerts fire
- **Log export** to CSV/JSON from the Logs Explorer
- **Full-text search** with MongoDB Atlas Search for better message querying
- **Docker Compose** for one-command local development
- **E2E tests** with Cypress and API tests with Jest/Supertest
- **Service health monitoring** with uptime tracking per service
- **Log sampling** at high volume to reduce storage costs

---

## Resume Description

> **Distributed Log Processing & Monitoring System**
>
> Built a full-stack observability platform for centralized log collection from multiple microservices. Designed an asynchronous ingestion pipeline using Redis and BullMQ that processes logs through a concurrent worker pool and stores them in MongoDB. Implemented a cron-based alert engine that detects error spikes and repeated failures using aggregation pipelines, with automatic alert resolution. Built a React dashboard featuring real-time charts, multi-field log filtering with pagination, and an alert management interface.
>
> **Key technologies**: Node.js, Express, MongoDB, Redis, BullMQ, React, Recharts, TailwindCSS
>
> **Highlights**:
> - Asynchronous log processing via BullMQ with 5x concurrency, 3 retries, and exponential backoff
> - MongoDB aggregation pipelines for real-time analytics (by severity, service, hourly timeline)
> - Cron-based alert scanner with deduplication and auto-resolution logic
> - Production-grade backend with rate limiting, validation, centralized error handling
> - Responsive dashboard with live-updating charts and full-text search

---

## Interview Talking Points

### "Tell me about this project."

> I built a distributed log monitoring system — essentially a mini Datadog or Splunk. Multiple services send structured logs to a centralized backend. Instead of writing directly to the database, incoming logs go through a Redis-backed message queue using BullMQ. A worker pool processes them asynchronously with retry logic. Every 2 minutes, a cron job scans for anomalies like error spikes or repeated failures and generates alerts. The React frontend provides a dashboard with real-time charts, a log explorer with filtering, and an alert management page.

### "Why did you use a message queue instead of writing directly to MongoDB?"

> Decoupling ingestion from storage gives three benefits: (1) If MongoDB is slow or temporarily down, logs buffer in Redis instead of being lost. (2) The worker pool processes 5 jobs concurrently with automatic retries and exponential backoff, so transient failures don't drop logs. (3) The API returns 202 immediately, so the log-producing service isn't blocked waiting for a database write. This is the same pattern real observability systems like Datadog use.

### "How does the alert system work?"

> A node-cron job runs every 2 minutes and executes two MongoDB aggregation queries. The first groups ERROR logs by service over the last 5 minutes and flags any service exceeding 10 errors. The second groups ERROR logs by service+message over 10 minutes and catches any repeated message exceeding 5 occurrences. To avoid duplicate alerts, it checks for an existing ACTIVE alert with the same service and type — if found, it updates the count; otherwise, it creates a new one. On each scan, it also rechecks all ACTIVE alerts and resolves any where the condition is no longer true.

### "How does the frontend stay updated?"

> The dashboard and alerts pages use setInterval-based polling every 30 seconds. The logs explorer fetches on filter change with a 300ms debounce. I chose polling over WebSockets because at this scale it's simpler and sufficient. Each page uses a custom React hook (useLogs, useStats, useAlerts) that encapsulates the fetch logic, loading state, error handling, and auto-refresh interval.

### "What would you improve?"

> Three things: (1) Replace polling with WebSocket or Server-Sent Events for true real-time updates. (2) Add TTL indexes on the logs collection so old data automatically expires, preventing unbounded growth. (3) Add user authentication with JWT so the dashboard isn't publicly accessible. I'd also add Docker Compose for one-command local setup and E2E tests with Cypress.

### "How would this scale?"

> The queue-based architecture already supports horizontal scaling — you can run multiple worker instances across different machines consuming from the same Redis queue. MongoDB Atlas can auto-scale reads with replica sets. For higher write throughput, I'd shard the logs collection by serviceName. The alert scanner is idempotent, so running it on a single node with a distributed lock (like Redlock) would prevent duplicate scans. For the frontend, Vercel handles CDN and scaling automatically.

---

## License

MIT

---

Built as a portfolio project to demonstrate distributed systems, async processing, and full-stack engineering skills.
