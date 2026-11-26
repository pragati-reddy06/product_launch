# PreOrder India — Project Decisions

A crowdfunding platform for product ideas in India.
Creators list ideas, backers pre-order at early-bird prices, and if the
target is met by the deadline the campaign is funded.

## Stack

| Layer      | Tech                              |
|------------|-----------------------------------|
| Frontend   | React + Vite, Tailwind CSS, React Router |
| Backend    | Node.js + Express                 |
| Database   | PostgreSQL on Neon (free tier), `pg` package |
| Auth       | JWT + bcrypt (hand-written)       |
| Payments   | Simulated (Razorpay test mode later) |
| Testing    | Vitest (client), Jest + Supertest (server), Playwright (e2e) |
| Deploy     | Vercel (client), Render (server), Neon (db) |

## Decisions Log

| Date       | Decision                                                       |
|------------|----------------------------------------------------------------|
| 2026-11-16 | Module order: setup → UI → API → DB → connect → preorder → tests → deploy |
| 2026-11-16 | Funding logic runs on-fetch (no cron) because Render free tier sleeps |
| 2026-11-16 | Commission % stored but no payout logic for now                |
| 2026-11-16 | Dark background + yellow accents design theme                  |
| 2026-11-16 | `.gitignore` created first to prevent accidental secret commits |
| 2026-11-16 | Express route modularization: routes/ (auth, campaigns, me) and middleware/ (auth) |
| 2026-11-16 | In-memory data store for M3 testing before Neon DB setup in M4 |
| 2026-11-16 | Initial seeded admin: admin@preorderindia.com / admin123 for testing approval flow |
| 2026-11-16 | Database: PostgreSQL via Neon with connection pooling (pg.Pool) and SSL |
| 2026-11-16 | Parameterized SQL queries ($1, $2) used exclusively for SQL injection prevention |
| 2026-11-16 | Funding deadline resolution wrapped in atomic PostgreSQL transaction (BEGIN/COMMIT) |
| 2026-11-16 | DB constraint UNIQUE(campaign_id, user_id) to enforce single pre-order per user per campaign |
| 2026-11-16 | Centralized api service (api.js) automatically injecting JWT Authorization header |
| 2026-11-16 | React AuthContext providing global user state & localStorage session persistence |
| 2026-11-16 | ProtectedRoute wrapper for authenticated pages (/dashboard, /campaigns/new) |
| 2026-11-16 | Simulated payment modal for pre-orders with authorization latency & escrow reserve |
| 2026-11-16 | Verified atomic state transitions: met target -> 'funded'/'paid', missed -> 'failed'/'refunded' |
| 2026-11-26 | Test suite implemented: Vitest (unit/component), Jest + Supertest (API), Playwright (E2E) |
| 2026-11-26 | All 3 test levels verified and passing |
