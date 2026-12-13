# Event Ticket Booking System (TDD Kata)

A full-stack **Event Ticket Booking System** built with **Node.js, TypeScript, Express, PostgreSQL in production and SQLite locally** on the backend and **React, TypeScript, Vite, Tailwind CSS** on the frontend, following **Test-Driven Development (Red-Green-Refactor)** and **SOLID** principles.

## Overview

Users can register, sign in, browse and search upcoming events, book tickets, and cancel their bookings before an event starts. Admin users can create, update, delete events, and add seat capacity.

- **Live App (Vercel):** https://event-ticket-booking-system-gamma.vercel.app

## Tech Stack

- **Backend:** Node.js, TypeScript, Express 5, Neon PostgreSQL (production), SQLite (`better-sqlite3`), JWT (`jsonwebtoken`), `bcryptjs`
- **Testing:** Jest, `ts-jest`, Supertest (isolated file-based SQLite per test)
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, `lucide-react`

---

## Core Features & Business Rules

### Backend (RESTful API)
- **Authentication:** `POST /api/auth/register`, `POST /api/auth/login` (JWT Bearer token)
- **Events (Protected):**
  - `POST /api/events` — Create event (Admin only)
  - `GET /api/events` — List all upcoming events
  - `GET /api/events/search` — Filter by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`
  - `PUT /api/events/:id` — Update event details (Admin only)
  - `DELETE /api/events/:id` — Delete event (Admin only)
  - `POST /api/events/:id/add-seats` — Add seats to an event (Admin only)
- **Bookings (Protected):**
  - `POST /api/events/:id/book` — Book tickets (`{ "tickets": 2 }`) inside a database transaction
  - `GET /api/bookings/me` — View logged-in user's bookings
  - `POST /api/bookings/:id/cancel` — Cancel booking (owner only, before event starts)

### Business Rules Enforced
- **Unique Event Code:** Duplicate `event_code` on create or update is rejected with `409 Conflict`.
- **Ticket Count Validation:** Must be a whole number >= 1 and <= `seats_available`. Invalid requests return `400` without modifying seats.
- **No Past Events:** Events whose `date_time` has already passed cannot be booked.
- **Booking Record:** Stores user, event, ticket count, `total_price` at time of booking, `booking_time`, and `status` (`confirmed` / `cancelled`).
- **Cancellation Rules:** Only the booking owner can cancel before the event starts; restores seats atomically; double-cancellation is rejected.

---

## Local Setup & Running the Project

### Prerequisites
- Node.js `v20+` and `npm`
- Git

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```
The backend API runs on `http://localhost:5000` (SQLite database stored at `backend/data/database.sqlite`).

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The React SPA runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

### 3. Running Backend Tests
```bash
cd backend
npm run test:coverage
```

### 4. Deploying to Vercel (Frontend + Backend)
1. Import the GitHub repository directly on [Vercel](https://vercel.com/new) with the **Root Directory** set to `.` (default).
2. Set `DATABASE_URL` to a dedicated Neon PostgreSQL connection string and `JWT_SECRET` to a strong random secret in Vercel production settings.
3. Run `vercel deploy --prod` from the root. Vercel serves the API from `backend/src/index.ts` and the frontend from `frontend/dist`. The first request initializes the schema and demo events. Public registration creates customer accounts.

GitHub Actions checks the frontend and database-backed `/api/health` every 15 minutes. Accounts and bookings are shared across logins. Saved events, followed organizers and city preferences remain browser-local.

---

## Test Report

See [docs/TDD_GUIDE.md](docs/TDD_GUIDE.md) for a simple step-by-step guide and templates for writing new backend and frontend tests.

### Backend (`npm run test:coverage` in `backend/`)
- **Test Suites:** `5 passed, 5 total` (`tests/health.test.ts`, `tests/auth.test.ts`, `tests/events.test.ts`, `tests/bookings.test.ts`, `tests/sqlJsAdapter.test.ts`)
- **Tests:** `38 passed, 38 total`

### Frontend (`npm test` in `frontend/`)
- **Test Files:** `8 passed (8)` (`LandingPage.test.tsx`, `AuthPage.test.tsx`, `EventsDashboard.test.tsx`, `ETicketCard.test.tsx`, `MyBookingsPage.test.tsx`, `AdminPanel.test.tsx`, `ProfileSettingsPage.test.tsx`, `AppRouting.test.tsx`)
- **Tests:** `22 passed (22)`

| File | % Stmts | % Branch | % Funcs | % Lines |
| --- | --- | --- | --- | --- |
| **All files** | **93.79** | **80.90** | **98.21** | **93.76** |
| `src/app.ts` | 94.59 | 85.71 | 100.00 | 94.59 |
| `src/config/database.ts` | 93.75 | 42.85 | 100.00 | 93.75 |
| `src/config/schema.ts` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/config/seed.ts` | 93.33 | 33.33 | 100.00 | 93.33 |
| `src/config/sqlJsAdapter.ts` | 88.40 | 52.00 | 90.90 | 88.05 |
| `src/middleware/authMiddleware.ts` | 94.73 | 100.00 | 100.00 | 94.73 |
| `src/routes/authRoutes.ts` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/routes/bookingRoutes.ts` | 94.44 | 100.00 | 100.00 | 94.44 |
| `src/routes/eventRoutes.ts` | 95.83 | 100.00 | 100.00 | 95.83 |
| `src/services/authService.ts` | 97.43 | 95.65 | 100.00 | 97.43 |
| `src/services/bookingService.ts` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/services/eventService.ts` | 90.47 | 79.74 | 100.00 | 90.47 |
| `src/utils/parseId.ts` | 100.00 | 71.42 | 100.00 | 100.00 |

---

## Screenshots

### Landing Page
![Landing Page](docs/screenshots/landing.jpg)

### Events Dashboard & Search Filters
![Events Dashboard](docs/screenshots/events-dashboard.jpg)

### My Bookings (Digital E-Tickets)
![E-Tickets Page](docs/screenshots/e-tickets.jpg)

---

## My AI Usage

### AI Tools Used
- **Google Antigravity** (`https://github.com/google-antigravity`)

### How I Used AI
- **Repository & Architecture Scaffolding:** Used Google Antigravity to initialize the monorepo structure (`backend/`, `frontend/`, `prompts/`), `.gitignore`, TypeScript/Jest configurations, and SQLite schema.
- **Test-Driven Development (Red-Green-Refactor):** Used AI to write failing Supertest integration tests first for Auth, Events, and Bookings (`RED` commits), verify failures, and then implement modular services and Express routes (`GREEN` commits) while extracting shared utilities like `parsePositiveId`.
- **Frontend Implementation:** Used AI to build the React + Tailwind CSS SPA (`AuthPage`, `EventsDashboard`, `MyBookingsPage`, `AdminPanel`, and typed API client) and resolve TypeScript `verbatimModuleSyntax` build checks.
- **Version Control Transparency:** Every AI-assisted commit includes `https://github.com/google-antigravity` and the `Co-authored-by: google-antigravity <google-antigravity@users.noreply.github.com>` trailer.

### Reflection on AI Impact
- AI significantly accelerated boilerplate setup, test case generation, and frontend UI creation, allowing me to focus on enforcing strict business rules (atomic SQLite transactions for seat counts, ownership checks on cancellations, and unique event codes) and maintaining a clean Red-Green-Refactor commit history.
- Reviewing AI-generated code caught subtle environment details early (such as pinning TypeScript `5.8.x` for `ts-jest` compatibility and using `import type` for Vite's `verbatimModuleSyntax`), reinforcing the importance of running tests and builds after every step.
