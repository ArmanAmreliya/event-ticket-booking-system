# Event Ticket Booking System (TDD Kata)

A full-stack **Event Ticket Booking System** built with **Node.js, TypeScript, Express, SQLite** on the backend and **React, TypeScript, Vite, Tailwind CSS** on the frontend, following **Test-Driven Development (Red-Green-Refactor)** and **SOLID** principles.

## Overview

Users can register, sign in, browse and search upcoming events, book tickets, and cancel their bookings before an event starts. Admin users can create, update, delete events, and add seat capacity.

- **Live App (Vercel):** https://event-ticket-booking-system-two.vercel.app

## Tech Stack

- **Backend:** Node.js, TypeScript, Express 5, SQLite (`better-sqlite3`), JWT (`jsonwebtoken`), `bcryptjs`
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
2. Add the environment variable `JWT_SECRET` (any strong random string) in **Project Settings → Environment Variables**.
3. Click **Deploy** — Vercel uses `vercel.json` to build the React SPA (`frontend/dist`) and serve the Express API from `api/index.ts` (`/api/*`).

---

## Test Report

### Backend (`npm run test:coverage` in `backend/`)
- **Test Suites:** `4 passed, 4 total` (`tests/auth.test.ts`, `tests/events.test.ts`, `tests/bookings.test.ts`, `tests/sqlJsAdapter.test.ts`)
- **Tests:** `25 passed, 25 total`

### Frontend (`npm test` in `frontend/`)
- **Test Files:** `6 passed (6)` (`ETicketCard.test.tsx`, `AuthPage.test.tsx`, `EventsDashboard.test.tsx`, `MyBookingsPage.test.tsx`, `ProfileSettingsPage.test.tsx`, `AppRouting.test.tsx`)
- **Tests:** `14 passed (14)`

| File | % Stmts | % Branch | % Funcs | % Lines |
| --- | --- | --- | --- | --- |
| **All files** | **89.61** | **76.21** | **97.56** | **89.61** |
| `src/app.ts` | 93.33 | 50.00 | 75.00 | 93.33 |
| `src/config/database.ts` | 92.85 | 40.00 | 100.00 | 92.85 |
| `src/middleware/authMiddleware.ts` | 94.73 | 100.00 | 100.00 | 94.73 |
| `src/routes/authRoutes.ts` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/routes/bookingRoutes.ts` | 94.44 | 100.00 | 100.00 | 94.44 |
| `src/routes/eventRoutes.ts` | 91.66 | 77.77 | 100.00 | 91.66 |
| `src/services/authService.ts` | 92.30 | 86.95 | 100.00 | 92.30 |
| `src/services/bookingService.ts` | 91.42 | 85.00 | 100.00 | 91.42 |
| `src/services/eventService.ts` | 80.95 | 72.15 | 100.00 | 80.95 |
| `src/utils/parseId.ts` | 85.71 | 57.14 | 100.00 | 85.71 |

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
