# Duely

Track recurring expenses: what is due, how much is left to pay this month, and what is already paid.

![Duely monthly view with sample data](docs/screenshot.png)

## Overview

Duely replaces a spreadsheet of recurring expenses: utilities, insurance, subscriptions, installments and yearly charges. Each expense is entered once; every month you write down the due date and the amount, and mark it as paid when you pay it ("painting" the cell, as in the spreadsheet it replaces). It also keeps track of money other people owe you.

The app is designed for a desktop browser and for a non-technical, older user: large text, buttons that always carry a text label, nothing that only appears on hover, and no "are you sure?" dialogs, because every destructive action can be undone. The UI is in Spanish (Argentina); the labels quoted below are the exact UI text, with an English explanation.

It runs in production at <https://duely-lovat.vercel.app>. Sign-in is with Google and limited to an allowlist of email addresses.

Design documents (in Spanish):

- [Due dates: main design](docs/superpowers/specs/2026-12-05-vencimientos-design.md)
- [Monthly summary screen](docs/superpowers/specs/2026-12-05-resumen-design.md)
- [Debts screen](docs/superpowers/specs/2026-12-05-deudas-design.md)
- [Mockup of the main screen](docs/superpowers/mockups/2026-12-05-pantalla-principal.html) (open it in a browser; the amounts are examples)

## Features

### Screens

Five tabs across the top, plus a settings button:

| Tab | Path | What it shows |
|---|---|---|
| "Resumen" (Summary) | `/` | The home screen. A greeting; a card with "Te queda pagar en &lt;mes&gt;" (left to pay this month), a progress bar ("Ya pagaste $ X de $ Y") and a separate line for pending US dollars; three alert cards, "Ya venció" (overdue), "Esta semana vencen" (due in the next 7 days) and "Falta anotar" (amounts not entered yet), each linking to "Lo que viene"; a calendar of the current month where every due item can be opened; and "¿En qué se va la plata de &lt;mes&gt;?", one bar per expense type. Any unknown path also lands here. |
| "Lo que viene" (Coming up) | `/lo-que-viene` | The action list. Pending items grouped as "Ya venció" (overdue, from any month), "Esta semana" (today to 7 days) and "Más adelante" (later, up to the horizon), each sorted by date. Every row has one main button: "Ya lo pagué" (mark as paid) or "Anotar monto" (enter the amount). At the bottom, a collapsed "Ya pagados en &lt;mes&gt;" section lists this month's paid items, each with "Despintar" (mark as unpaid). |
| "Planilla" (Spreadsheet) | `/planilla` | One calendar year with months as columns and arrows to change the year. Rows are grouped by payment method, with a subtotal per method and month and a "Total del mes" row. Pesos and dollars are totaled separately. Clicking a cell opens the editor. |
| "Mis gastos" (My expenses) | `/gastos` | The expenses themselves, grouped by type. "Agregar un gasto" adds one; each has "Cambiar" (edit) and "Ya no lo pago" (stop paying it: ends it in the current month and keeps past months). Ended expenses go to a collapsed "Dados de baja" section, with "Lo vuelvo a pagar" (resume) and "Borrar" (delete). |
| "Deudas" (Debts) | `/deudas`, `/deudas/:id` | Money other people owe you, in pesos or dollars. The list shows the total still owed ("Te deben ... en total") and moves fully paid debts to "Ya terminaron de pagarte". The detail page shows "Te debe" / "Ya te pagó" / "Falta" with a progress bar and the payments grouped by month. Payments are received in pesos: for a dollar debt you also enter the exchange rate and the app shows how many dollars that was. A dollar debt that is less than US$ 1 short of (or over) its total counts as paid off. |
| "Ajustes" (Settings) | `/ajustes` | Edit the two lists used to classify expenses, "Tipos de gasto" (expense types) and "Formas de pago" (payment methods): add, rename, reorder with "Subir"/"Bajar", and remove ("Quitar") only if no expense uses it. Shows the signed-in account and a "Salir" (sign out) button. |

The due-item editor opens from "Resumen", "Lo que viene" and "Planilla". It has the date and the amount, "Ya lo pagué" or "Despintar", "Confirmar este monto" when the amount is a suggestion, and "Este mes no se paga" (not paid this month: the item stops counting and is not shown as pending).

### Behavior

- **Expenses** have a name, a type, a payment method, a currency (pesos or US dollars), a frequency (monthly, every 2, 3 or 6 months, or yearly), an optional usual due day, a start month and an optional end month (for installments). The months in which an expense is due follow from the start month and the frequency.
- **Suggestions.** If the two most recent amounts you confirmed for an expense are equal, that amount is suggested for the following months and clearly marked as "Monto sugerido". Suggested amounts count toward the totals, which then show a "≈" prefix. A suggested date (same day as the last one, or the usual due day, or the end of the month) is also shown with "≈". Paying a suggested amount asks "¿Pagaste $ X?" first, with "Sí" (yes) and "Fue otro monto" (it was a different amount).
- **Horizon.** "Lo que viene" asks for attention from today to whichever is later: the end of the current month or today plus 14 days. Items without an amount inside the horizon show "Falta el monto" (amount missing).
- **Undo.** Changes show a toast with "Deshacer" (undo) for a few seconds: paying or unpaying, editing a due item, and adding, editing, ending or deleting expenses, debts, payments and list entries. Deleted expenses and debts are soft-deleted so they can be restored.
- **Filters** by type and by payment method on "Lo que viene" and "Planilla". They are not remembered between visits.
- **Dates and money.** "Today" is computed in the `America/Argentina/Buenos_Aires` time zone on both server and client. Amounts use Argentine formatting; pesos and dollars are never converted into each other.
- **Motion.** Animations use `framer-motion` and are turned off when the operating system asks for reduced motion.
- **Shared data.** All allowed accounts see the same data: there is no per-user separation. On the first sign-in against an empty database, the API seeds the default lists: types "Casa", "Seguros", "Suscripciones", "Cuotas y préstamos", "Impuestos" and "Otros", and payment methods "Efectivo" and "Transferencia".
- **Sessions** last 180 days and are renewed on every visit.

## Tech stack

- **Monorepo:** Bun workspaces (`shared`, `server`, `client`), strict TypeScript, Node 22.
- **Client:** React 18, Vite 5, MUI 6 (with MUI X Date Pickers and Day.js), TanStack Query 5, React Router 6, `framer-motion`, `clsx`.
- **Server:** Express 4, Mongoose 8, `google-auth-library` (Google OAuth with PKCE), `jose` (signed session cookies), `cookie-parser`.
- **Shared:** `zod` schemas for the API payloads and the pure business logic used by both server and client.
- **Database:** MongoDB 7 in Docker for local development, MongoDB Atlas in production.
- **Tests:** Vitest 2, Testing Library with jsdom, Supertest, `mongodb-memory-server`.
- **Hosting:** Vercel: the client as a static site and the Express API as a single serverless function.

## Project structure

```text
.
├── api/
│   └── index.ts            Vercel function: connects to MongoDB and hands each request to the Express app
├── client/                 React app (Vite)
│   ├── index.html
│   ├── vite.config.ts      dev server on port 5174, proxies /api to http://localhost:4200
│   └── src/
│       ├── pages/          one component per screen
│       ├── components/     UI components grouped by feature
│       ├── hooks/          data, form and action hooks
│       ├── domain/         pure view logic: UI texts, lookups, form adapters
│       ├── api/            fetch wrapper and TanStack Query hooks
│       ├── auth/           current-user query and sign-out
│       └── testing/        test fixtures and render helpers
├── server/                 Express API
│   └── src/
│       ├── index.ts        local entry point (port 4200)
│       ├── config.ts       reads and validates the environment variables
│       ├── auth/           Google OAuth, session cookie, allowlist and Origin checks
│       ├── db/             Mongoose models and connections
│       ├── http/           app factory, routes and error handling
│       ├── listas/         seeding of the default types and payment methods
│       ├── vercel/         serverless handler, plus a test that checks vercel.json
│       └── testing/        in-memory MongoDB and auth helpers for tests
├── shared/                 @duely/shared: DTO schemas (src/dtos.ts) and business logic (src/domain/)
├── docs/superpowers/       design specs, implementation plans and a mockup (Spanish)
├── docker-compose.yml      local MongoDB
├── vercel.json             Vercel build, function, rewrites and headers
├── vitest.config.ts        test configuration for all workspaces
└── tsconfig.json           type-checks shared, server, client and api together
```

Business rules (frequencies, suggestions, horizon, grouping, totals, debts) live in `shared/src/domain/` as plain TypeScript with a test next to each module, so the server and the client use the same logic. View-only logic lives in `client/src/domain/`; components only render.

### API

All routes are under `/api`. Everything except `/api/health`, the two Google sign-in routes and `/api/auth/logout` requires a session.

| Route | Purpose |
|---|---|
| `GET /api/health` | Health check, returns `{"status":"ok"}` |
| `/api/auth/google`, `/api/auth/google/callback` | Google sign-in |
| `GET /api/auth/me`, `POST /api/auth/logout` | Current user (also renews the session) and sign-out |
| `/api/tipos`, `/api/medios` | Expense types and payment methods |
| `/api/gastos` | Expenses |
| `/api/vencimientos` | Due items: date, amount, paid and "not paid this month" per expense and month |
| `/api/deudas` | Debts and their payments |

## Requirements

- [Bun](https://bun.sh) 1.3 or newer, and Node 22.
- Docker, for the local database.
- A Google OAuth client (see [Google sign-in](#google-sign-in)).

## Local development

1. Install dependencies:

   ```bash
   bun install
   ```

2. Start MongoDB on `localhost:27019`:

   ```bash
   docker compose up -d
   ```

3. Create your `.env` and fill it in (see the table below):

   ```bash
   cp .env.example .env
   ```

   `MONGODB_URI` and `PUBLIC_URL` already have the right local values. You need to fill in `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET` and `ALLOWED_EMAILS`. To generate a session secret:

   ```bash
   openssl rand -base64 48
   ```

4. Start the API on `http://localhost:4200` and the app on `http://localhost:5174`:

   ```bash
   bun run dev
   ```

   Open `http://localhost:5174`. Vite forwards `/api` to the API, so the browser only talks to port 5174.

### Environment variables

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection string. Locally, `mongodb://localhost:27019/duely` (the Docker database). |
| `GOOGLE_CLIENT_ID` | Yes | Client ID of the Google OAuth client (see [Google sign-in](#google-sign-in)). |
| `GOOGLE_CLIENT_SECRET` | Yes | Client secret of the same OAuth client. |
| `SESSION_SECRET` | Yes | At least 32 random characters. Signs the session and OAuth state cookies. |
| `ALLOWED_EMAILS` | Yes | Comma-separated emails allowed to sign in (case-insensitive). Each one must also be a test user in Google. |
| `PUBLIC_URL` | Yes | Public origin of the app: `http://localhost:5174` locally. The OAuth callback is `<PUBLIC_URL>/api/auth/google/callback`, writes from any other `Origin` are rejected, and cookies are marked `Secure` when it uses `https`. |
| `PORT` | No | Port of the local API, `4200` by default. The Vite proxy is fixed to `4200`, so change `client/vite.config.ts` too if you change it. |
| `ATLAS_URL` | No | The production Atlas URI, to query the production database from your machine. It is not in `.env.example` (add it by hand) and no code or script reads it yet. |

The API refuses to start if a required variable is missing (`Falta configurar: ...`) or if `SESSION_SECRET` is shorter than 32 characters.

## Scripts

Run them from the repository root.

| Command | What it does |
|---|---|
| `bun run dev` | Runs `dev:server` and `dev:client` together. |
| `bun run dev:server` | API with `tsx watch`, loading `.env`, on port 4200. |
| `bun run dev:client` | Vite dev server on port 5174, proxying `/api` to the API. |
| `bun run build` | Builds `shared` to `shared/dist` with `tsc`, then the client to `client/dist` with Vite. This is the Vercel build command. |
| `bun run test` | Runs every test once with Vitest. |
| `bun run test:watch` | Runs Vitest in watch mode. |
| `bun run typecheck` | Type-checks `shared`, `server`, `client` and `api` with `tsc --noEmit`. |

Workspace scripts: `@duely/client` has `dev`, `build` and `preview` (serves the built client), and `@duely/shared` has `build`. Run them with a filter, for example `bun run --filter '@duely/client' preview`. `@duely/server` has no scripts of its own.

## Testing

```bash
bun run test
bun run typecheck
```

Use `bun run test`, not `bun test`: the latter starts Bun's built-in test runner instead of Vitest.

- Tests sit next to the code as `*.test.ts` or `*.test.tsx` under each workspace's `src/` folder. The root `vitest.config.ts` runs all of them.
- Client tests run in jsdom with Testing Library, with animations turned off. Server and shared tests run in Node.
- Server tests use `mongodb-memory-server`, so they do not need Docker. It downloads a MongoDB binary once and caches it.
- `server/src/vercel/vercelConfig.test.ts` checks `vercel.json` and `.vercelignore`: output directory, function, rewrites, region, security headers, and that `.env` is never uploaded.

## Production on Vercel

Duely runs on Vercel at <https://duely-lovat.vercel.app>. The client is served as a static site and the Express API as one function (`api/index.ts`; `vercel.json` sends every `/api/*` request there), in the `gru1` region (São Paulo). The database is a free MongoDB Atlas cluster. Every merge to `main` deploys production. Branch preview deployments have no environment variables: they do not touch any database and the API answers `{"error":"Error interno"}` (internal error).

What `vercel.json` sets up:

- Install with `bun install --frozen-lockfile`, build with `bun run build`, serve `client/dist`.
- `api/index.ts` as the only function, with a 30-second maximum duration.
- Rewrites: `/api/*` to the function, everything else to `index.html` (client-side routing).
- Headers on every route: `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin` and `Content-Security-Policy: frame-ancestors 'none'`.

### Verifying a deploy

`https://duely-lovat.vercel.app/api/health` must answer:

```json
{"status":"ok"}
```

and signing in must work. The function connects to MongoDB and validates the environment variables before handling any request, so the health check also tests the database and the variables. If something fails, the function log says what (`Arranque: ...`, "startup").

### Production environment variables

Set them in Vercel → project `duely` → Settings → Environment Variables, **for Production only**. All of them are **Secret**, except `PUBLIC_URL`, which is **Config**. A Secret cannot be read after it is saved: to change one, use Edit and paste the new value. After changing a variable, redeploy or merge to `main`.

If you paste a whole `.env` into the form, Vercel saves every variable as Config and for both Production and Preview. You then have to switch each one to Secret and restrict it to Production.

| Variable | Value |
|---|---|
| `MONGODB_URI` | The Atlas URI, with the `duely` database (see [MongoDB Atlas](#mongodb-atlas)). |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | The ones from the "Duely" OAuth client. |
| `SESSION_SECRET` | A new one, different from the local one (`openssl rand -base64 48`). |
| `ALLOWED_EMAILS` | The emails allowed to sign in, comma-separated. |
| `PUBLIC_URL` | `https://duely-lovat.vercel.app` |

### MongoDB Atlas

Duely has its own Atlas project with a free (M0) cluster on AWS São Paulo (`sa-east-1`).

- **Database Access:** a user just for the app, with a long random password and the `readWrite` role on the `duely` database.
- **Network Access:** `0.0.0.0/0`, because Vercel has no fixed IP addresses. Access is protected by the credentials and TLS.
- **Connection string:** take the one Atlas gives you and add the database name:

  ```text
  mongodb+srv://<user>:<password>@<cluster-host>/duely?retryWrites=true&w=majority
  ```

  It goes in `MONGODB_URI` in Vercel and in `ATLAS_URL` in your local `.env`. If you change the password, update both.

### Google sign-in

An OAuth client named "Duely", of type "Web application", in a Google Cloud project. Its authorized redirect URIs are:

- `http://localhost:5174/api/auth/google/callback` (development)
- `https://duely-lovat.vercel.app/api/auth/google/callback` (production)

Google shows the client secret only once, when the client is created. To get another one: Clients → Duely → add a secret.

The OAuth consent screen is External and in **Testing**: only the emails listed under Audience → Test users can sign in.

- **To add someone:** add their email to the test users and to `ALLOWED_EMAILS`, then redeploy.
- **To remove someone:** delete their email from `ALLOWED_EMAILS` and redeploy. They lose access even with an open session, because the API checks the allowlist on every request.

If Google rejects an account before returning to Duely, it is missing from the test users. If Duely shows "Ese mail no tiene permiso para entrar." (this email is not allowed), it is missing from `ALLOWED_EMAILS`.

## License

Released under the [MIT License](LICENSE).
