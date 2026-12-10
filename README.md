DevConnect is a responsive web platform that connects independent developers with clients seeking technical services.

**Live app:** https://devconnect-delivery.vercel.app

## Team Members

- Cesar Franco Chavez
- Lawani Covenant Jeremiah

## Features

- Registration, login, and logout for `CLIENT` and `DEVELOPER` accounts (Auth.js credentials).
- Developer profile creation, reading, editing, and deletion.
- Public developer directory with skill filtering and profile details.
- Clients create, read, edit, and archive their own pending project inquiries.
- Developers accept or decline pending inquiries directed to them.
- Dashboard with the inquiries relevant to the signed-in user.
- Responsive pages with validation, loading, empty, success, and error states.

Administration, moderation, payments, bidding, chat, notifications, and image uploads are outside this MVP.

## Tech Stack

- Next.js (App Router), React, TypeScript
- Tailwind CSS
- PostgreSQL (Neon) with Prisma ORM
- Auth.js (NextAuth v5) with email and password credentials, passwords hashed with bcrypt
- Zod for server-side validation
- ESLint and Prettier

## Data Model

- `UserAccount`: account with role `CLIENT` or `DEVELOPER`.
- `DeveloperProfile`: public profile owned by a developer account.
- `ProjectInquiry`: request from a client to a developer.

Inquiry statuses are `PENDING`, `ACCEPTED`, and `DECLINED`. Archiving sets `archivedAt` (soft deletion). Archived inquiries are excluded from active lists and cannot be edited or change status. Deleting a developer profile does not delete existing inquiries, because inquiries reference user accounts.

## Getting Started

Prerequisites: Node.js, npm, and a PostgreSQL database (for example, Neon).

```bash
git clone https://github.com/CFrancoChavez/devconnect-delivery.git
cd devconnect-delivery
npm install
```

Create a `.env` file based on `.env.example`:

| Variable                | Description                                            |
| ----------------------- | ------------------------------------------------------ |
| `DATABASE_URL`          | Pooled PostgreSQL connection string used by the app    |
| `DATABASE_URL_UNPOOLED` | Direct connection string used by Prisma for migrations |
| `AUTH_SECRET`           | Secret for Auth.js sessions (`npx auth secret`)        |

Apply the committed migrations to an empty database, verify the connection, and start the app:

```bash
npx prisma migrate deploy
npm run db:check
npm run dev
```

Open `http://localhost:3000`. See `docs/database-setup.md` for database details.

## Available Scripts

| Command                | Purpose                                                |
| ---------------------- | ------------------------------------------------------ |
| `npm run dev`          | Starts the development server                          |
| `npm run build`        | Generates the Prisma Client and builds the application |
| `npm run start`        | Serves the production build                            |
| `npm run lint`         | Runs ESLint                                            |
| `npm run format`       | Formats project files with Prettier                    |
| `npm run format:check` | Checks code formatting                                 |
| `npm run db:generate`  | Generates the Prisma Client                            |
| `npm run db:check`     | Verifies the database connection                       |

## API

All inquiry endpoints require an authenticated session and return JSON. Errors use `{ "error": string, "fieldErrors"?: Record<string, string> }`.

| Method  | Route                         | Role      | Description                                              |
| ------- | ----------------------------- | --------- | -------------------------------------------------------- |
| `GET`   | `/api/inquiries`              | Any       | Lists the active inquiries sent or received by the user  |
| `POST`  | `/api/inquiries`              | CLIENT    | Creates an inquiry for a developer with a public profile |
| `PATCH` | `/api/inquiries/[id]`         | CLIENT    | Edits one of the client's own pending inquiries          |
| `POST`  | `/api/inquiries/[id]/archive` | CLIENT    | Archives one of the client's own inquiries               |
| `POST`  | `/api/inquiries/[id]/accept`  | DEVELOPER | Accepts a pending inquiry directed to the developer      |
| `POST`  | `/api/inquiries/[id]/decline` | DEVELOPER | Declines a pending inquiry directed to the developer     |

Response codes: `200` success, `201` created, `400` validation error, `401` not signed in, `403` wrong role or not the owner, `404` inquiry or developer not found, `500` unexpected server error.

Authentication is handled by Auth.js at `/api/auth/[...nextauth]`. Developer profile changes use Server Actions instead of API routes.

## Deployment

The app is deployed on Vercel with manual CLI deployments (no Git integration).

1. In the Vercel project, set `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, and `AUTH_SECRET` for the Production environment.
2. Apply migrations to the production database with `npx prisma migrate deploy`.
3. From an up-to-date, clean `main` branch, run:

```bash
npx vercel deploy --prod
```

## Known Issues and Limitations

- Deployments are manual; merging to `main` does not deploy automatically.
- Environment variables exist only for Production, so Vercel Preview deployments are not configured.
- There is no password reset or email verification.
- Developers receive no notification when a new inquiry arrives; they must check the dashboard.
- `npm audit` reports 7 moderate and 3 high findings in dependencies. The suggested forced fix downgrades Prisma, so it was not applied.

## Repository

https://github.com/CFrancoChavez/devconnect-delivery
