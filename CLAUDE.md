# LifeQuest

A personal wellness and life-management app, initially for one user. It should
feel modern, calm and motivating, never like a corporate admin dashboard.
Build a working MVP first, then improve it. Choose the simplest thing that works.

## Status

Current phase: 6 (update when a phase is approved)
1 Foundation and sign-in, 2 Tasks/habits/goals, 3 Dashboard, 4 Learning,
5 Finance, 6 Lifestyle, Entertainment and Settings, 7 Analytics, 8 Polish and deployment

## Working rules

- Work only on the approved phase.
- Do not add features, dependencies or services without approval.
- Do not design for hypothetical enterprise needs.
- Read existing files before changing them.
- Ask when a critical decision cannot be inferred.

## Stack

JavaScript (ES modules), Node 26 (minimum 22.24)

- client: React, Vite, Tailwind CSS, React Router, TanStack Query, Recharts
- server: Express 5, Mongoose, MongoDB, Zod
- sign-in: express-session, connect-mongo, bcryptjs
- tests: Vitest, Supertest
- Keep `mongodb` pinned to the driver version Mongoose uses, so only one
  driver is installed. Check with `npm ls mongodb`.

## Commands

- `docker compose up -d`: local MongoDB
- `npm run dev`: client on port 5173, API on port 4000
- `npm run lint`, `npm run format`, `npm run format:check`
- `npm test`: needs MongoDB running
- `npm run build`
- `npm run reset-password -- someone@example.com`

## Structure

- `client/src/features/<name>`: pages and components for one module
- `client/src/components`: shared UI
- `server/src/modules/<name>`: routes, service, models, schemas
- Routes handle HTTP. Services hold rules, queries and calculations.
- Dashboard and analytics only read, by calling other modules' services.
- API errors are `{ error: { message, fields } }`. Throw `HttpError`.

## Data rules

- Every service function takes `userId` and every query uses it.
- Calendar dates are `YYYY-MM-DD` text supplied by the client.
- Calculate streaks, balances and totals; do not store them.
- Archive habits, categories and savings goals; do not delete their history.

## Money

- Kenyan Shillings (KES) is the only currency. Use it consistently for all
  labels, formatting, calculations and default financial settings.
- Store amounts as integer cents (KSh 1,250.50 is stored as 125050).
- Display amounts in KSh. Convert only when showing or reading input, through
  one shared helper. Never calculate with decimal amounts.

## Finance scope

Manual record-keeping only. Never add bank or M-Pesa connections, payments,
transfers, automatic imports, or storage of account or card details.

## Security and privacy

- The GitHub repository is public. Never commit user-generated data,
  credentials or secrets. This includes database dumps, exports, screenshots
  and logs, and test data containing real personal information.
- Test data is invented and uses `example.com` email addresses.
- Secrets live in `server/.env`, which is ignored. Only `.env.example`, with no
  real values, is committed.
- Sessions use an HttpOnly cookie. No roles, social sign-in or MFA.
- Validate all input with Zod.
- Never log passwords, emails, journal text or amounts.

## Interface

- Use the design tokens in `client/src/styles/index.css`, not raw colours.
- Support light, dark, keyboard and phone widths.
- Every page has loading, empty and error states.
- Missed days are neutral, never red.

## Before finishing

Lint, tests and build pass, and the change was checked in both themes and at
phone width. Never weaken a test to make it pass.
