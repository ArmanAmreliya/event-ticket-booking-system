# Simple TDD Guide (Backend & Frontend)

This guide explains how tests are written in this project using simple language and a clean **3-step pattern** so you can easily read or add new test cases.

---

## The 3-Step Pattern Used in Every Test

Every test file follows the **Arrange -> Act -> Assert** pattern:

1. **Arrange**: Set up the test data (for example, a test user, an event, or mock API data).
2. **Act**: Perform the action you want to test (for example, send an API request or click a button).
3. **Assert**: Check that the result is what you expected (status code, response data, or text on screen).

---

## How Red-Green-Refactor Works

1. **RED (Write a failing test first)**
   - Write the test before writing the feature code.
   - Run `npm test` and confirm the new test fails.
2. **GREEN (Write just enough code to pass)**
   - Implement the feature in `src/`.
   - Run `npm test` and confirm all tests pass.
3. **REFACTOR (Clean up)**
   - Remove duplicate code and improve naming while keeping `npm test` green.

---

## Backend Tests (`backend/tests/`)

All backend tests use **Jest** + **Supertest** and an isolated temporary SQLite database (`createTestDb`) so tests never touch your real database.

| File | What It Tests |
| --- | --- |
| `tests/health.test.ts` | Health check (`/api/health`), 404 JSON for unknown routes, and invalid JSON handling |
| `tests/auth.test.ts` | User/admin registration, duplicate email check, login, and password validation |
| `tests/events.test.ts` | Creating, listing, searching, updating, deleting events, unique `event_code`, and adding seats |
| `tests/bookings.test.ts` | Booking tickets, seat count rules, past event blocking, user booking history, and cancellation |
| `tests/sqlJsAdapter.test.ts` | Vercel serverless WebAssembly SQLite adapter + initial demo event seeding |

### Run Backend Tests
```bash
cd backend
npm test
npm run test:coverage
```

### Simple Backend Test Template
```ts
it('returns 200 when health endpoint is called', async () => {
  // 1. Arrange: app is already created in beforeEach()

  // 2. Act: call GET /api/health
  const res = await request(app).get('/api/health');

  // 3. Assert: check status and response body
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ status: 'ok' });
});
```

---

## Frontend Tests (`frontend/src/tests/`)

All frontend tests use **Vitest** + **React Testing Library**. API calls are mocked with `vi.mock('../api/client')` so UI tests run fast without needing a live backend server.

| File | What It Tests |
| --- | --- |
| `src/tests/LandingPage.test.tsx` | Hero headline, Arijit Singh E-Ticket preview, Sign In and Get Started buttons |
| `src/tests/AuthPage.test.tsx` | Login submission, error message display, and switching to Register form |
| `src/tests/EventsDashboard.test.tsx` | Event cards, Sold Out / Started disabled buttons, bookmarking, and booking confirmation modal |
| `src/tests/ETicketCard.test.tsx` | E-Ticket details, barcode rendering, and Cancel Booking button behavior |
| `src/tests/MyBookingsPage.test.tsx` | Filtering across Upcoming, Past, and Cancelled tabs and cancelling a booking |
| `src/tests/AdminPanel.test.tsx` | Creating an event, adding seats, and deleting an event |
| `src/tests/ProfileSettingsPage.test.tsx` | User details, changing city preference, toggling settings, and Sign Out |
| `src/tests/AppRouting.test.tsx` | Public routes, protected route redirects, and admin-only route protection |

### Run Frontend Tests
```bash
cd frontend
npm test
```

### Simple Frontend Test Template
```tsx
it('shows the page heading', () => {
  // 1. Arrange: render the component
  render(<MyComponent />);

  // 2. Act: (optional) click a button or type in an input
  fireEvent.click(screen.getByRole('button', { name: /save/i }));

  // 3. Assert: verify what appears on the screen
  expect(screen.getByText('Saved!')).toBeInTheDocument();
});
```
