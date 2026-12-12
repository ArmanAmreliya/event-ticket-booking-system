## 1. Understand the requirements

```text
Help me build an Event Ticket Booking System assessment using Node.js,
TypeScript, Express, SQLite, React, Vite, and Tailwind CSS.

Users should register, log in, browse upcoming events, search and filter events,
book tickets, see their bookings, and cancel before the event starts.
Admins should create, update, and delete events and add seat capacity.

Read the supplied assessment requirements and inspect the workspace first.
Identify unclear requirements, list the acceptance criteria, and propose a
small implementation plan. Follow test-driven development for business logic.
Do not add payments or other features beyond the assessment scope.
```

## 2. Scaffold the repository

```text
Set up backend/, frontend/, docs/, and prompts/ at the repository root.
Preserve any existing files. Configure a TypeScript Express backend and a
React TypeScript frontend with Vite and Tailwind CSS.

Configure Jest and Supertest for backend integration tests and Vitest with
React Testing Library for frontend behavior tests. Add development, build,
and test scripts. Configure the frontend development proxy for /api.
Add .gitignore and .env.example without real secrets.

Run the relevant setup checks and report the actual results, including
anything blocked by the environment.
```

## 3. Design persistence and service boundaries

```text
Design the SQLite schema for users, events, and bookings.
Users need a unique email, password hash, and role. Events need a unique
event_code, name, venue, category, date_time, price, and available seats.
Bookings need user and event references, ticket count, total price captured
at booking time, booking time, and confirmed/cancelled status.

Separate HTTP routes, authentication middleware, business services, and
database access. Use parameterized SQL, appropriate constraints, and an
isolated database for each test. Define how event deletion behaves when
bookings exist before implementing it.
```

## 4. Authentication: write failing tests

```text
Write integration tests for POST /api/auth/register and POST /api/auth/login.
Cover successful registration/login, duplicate email, missing or malformed
input, invalid credentials, and protected routes without a valid token.
Verify that password hashes never appear in responses and that registration
cannot grant an admin role through client-supplied fields.

Run the tests before implementing the feature. Show which assertions fail
because the behavior is missing; distinguish those from setup errors.
```

## 5. Authentication: implement and refactor

```text
Implement the authentication behavior covered by the tests using bcryptjs
for password hashing and JWTs for authenticated requests. Read JWT_SECRET
from the environment and validate the required configuration.

Add reusable authentication and admin authorization middleware. Return
consistent errors without exposing passwords or tokens in logs.
Run the tests, then refactor duplicated logic while keeping them passing.
```

## 6. Event management

```text
Write failing tests, then implement these protected endpoints:
POST /api/events (admin)
GET /api/events
PUT /api/events/:id (admin)
DELETE /api/events/:id (admin)
POST /api/events/:id/add-seats (admin)

Reject duplicate event codes on both create and update with 409.
Validate required fields, dates, prices, IDs, and whole-number seat counts.
Reject unauthorized admin operations. List upcoming events and handle
missing records consistently. Implement the agreed deletion behavior.
Run the tests and refactor shared validation where useful.
```

## 7. Event search and filters

```text
Add GET /api/events/search with name, venue, category, startDate, endDate,
minPrice, and maxPrice filters. Define inclusive date/price boundaries and
date-time handling explicitly. Support combined filters and empty results.

Write tests for individual filters, combined filters, malformed values, and
reversed ranges. Use parameterized queries and ensure the search route is
not mistaken for an event ID route. Implement and run the tests.
```

## 8. Atomic ticket booking

```text
Write failing integration tests for POST /api/events/:id/book with a body
such as { "tickets": 2 }, then implement it.

Require an authenticated user and a whole-number ticket count of at least
one. Reject past events, missing events, and insufficient availability.
Create the booking and reduce seats within one transaction. Capture the
total price at booking time rather than recalculating old bookings later.

Test that invalid requests leave seats unchanged, failures roll back, and
competing attempts cannot oversell the final seats. Run the tests against
the real database behavior, not only mocked transaction methods.
```

## 9. Booking history and cancellation

```text
Test and implement GET /api/bookings/me and
POST /api/bookings/:id/cancel.

A user must see only their own bookings. Only the booking owner can cancel,
and only before the event starts. Reject double cancellation and unknown
bookings. Restore seats and change booking status atomically.

Test ownership, start-time boundaries, repeated cancellation, and rollback
behavior. Verify that cancelling once restores exactly the booked quantity.
```

## 10. Frontend foundation and authentication pages

```text
Create the React application shell, routes, typed API client, authentication
state, login page, and registration page. Add protected user routes and
admin-only navigation, while keeping authorization enforced by the backend.

Use accessible labels, visible keyboard focus, clear validation, loading
states, and useful API error messages. Handle expired sessions and logout.
Write behavior tests for successful login, failed login, registration, and
protected-route redirects. Connect to the real API rather than hardcoded
success responses.
```

## 11. Event browsing and booking interface

```text
Build a responsive events dashboard with event cards and search/filter
controls for name, venue, category, date range, and price range.
Show event time, venue, price, and available seats clearly.

Add ticket quantity selection and booking confirmation. Prevent duplicate
submissions while a request is pending. Handle loading, no results, network
failure, sold-out events, and seats changing before submission.
Refresh availability after a successful booking. Test the main user flows.
```

## 12. My bookings and digital tickets

```text
Build the My Bookings page with digital ticket cards showing event details,
ticket quantity, booking reference, captured total price, and status.

Offer cancellation only where appropriate, ask for confirmation, display
server errors, and refresh the booking after success. Treat the server as
the final authority on cancellation eligibility. Do not imply that a
decorative QR code provides real ticket validation.
Test empty bookings, successful cancellation, and rejected cancellation.
```

## 13. Admin interface

```text
Build an admin panel for creating, editing, deleting events, and adding
seats. Reuse form validation and show duplicate-code errors beside the
relevant field. Require confirmation for deletion and explain any booking
constraints returned by the API.

Test key form and authorization behavior. Verify that ordinary users cannot
perform admin actions by calling the API directly.
```

## 14. Review and verify

```text
Review the implementation against the acceptance criteria. Check input
validation, SQL parameterization, authentication, ownership, seat accounting,
transaction rollback, date-time boundaries, and price handling.

Run backend tests and coverage, frontend tests, both production builds, and
the frontend lint script. Fix failures and rerun affected checks. Review
desktop and mobile layouts, keyboard navigation, and loading/error states.
Report actual commands and outcomes; do not invent coverage or pass counts.
```

## 15. Deployment preparation

```text
Inspect the actual deployment configuration and prepare the app for the
chosen hosting environment. Verify API routing, frontend fallback routes,
environment variables, and database persistence before recommending a setup.

Confirm whether the platform supports durable SQLite storage and the
required transaction behavior. Do not describe temporary function storage
as a persistent production database. Explain any required storage change.
Prepare deployment instructions and validate the build. Publish only when
I explicitly request deployment.
```

## 16. Documentation and authentic history

```text
Update README.md with verified setup commands, environment variable names,
API routes, business rules, test commands, actual test results, and known
limitations. Include screenshots from the running application if available.

Save every assessment conversation in prompts/ using the tool's original
export or public share links. If export is unavailable, include a complete
verbatim conversation copy and identify the tool. Only redact credentials,
personal information, and local paths where necessary.

Keep prompts clearly separate from historical records. Do not recreate
missing conversations, claim unrun tests passed, or invent earlier commits.
```
