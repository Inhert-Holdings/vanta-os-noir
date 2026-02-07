# Vanta OS

Quiet-luxury, business-friendly restaurant OS (local-first) with a monorepo layout.

## Prerequisites
- Node.js 18+ (LTS recommended)
- pnpm 9+

## Environment
For the server, copy `.env.example` into `apps/server/.env`:
```
copy .env.example apps\server\.env
```
Defaults are already local-first (SQLite + localhost ports). Frontend apps also default to `http://localhost:4000` and `ws://localhost:4000`. Set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_WS_URL` in each app if you need custom URLs.

## Install
```
pnpm install
```

## Run (one command)
```
pnpm dev
```
- Server: http://localhost:4000
- POS: http://localhost:3000
- KDS: http://localhost:3001
- Admin: http://localhost:3002

On first run the server auto-creates the SQLite database and seeds demo data.

Seeded orgs and logins:
- Organizations: Ruby's, SIP, Drip (select on login).
- Admin email: `admin@rubys.local`, `admin@sip.local`, `admin@drip.local`
- Super admin: `admin@vanta.os`
- Default password: `vanta1234`
- POS/KDS PINs (per org): Admin `1111`, Waiters `2222`/`3333`, Kitchen `4444`, Super Admin `9000`

## Reset DB
```
pnpm reset:db
```

## Switch SQLite -> Postgres later
1. Update `apps/server/prisma/schema.prisma`:
   - Change the datasource provider to `postgresql`.
2. Set `DATABASE_URL` to your Postgres connection string.
3. Run migrations:
```
pnpm --filter @vanta/server prisma:migrate
```

## Printer adapter
The server exposes a printer endpoint:
- `POST /print/order/:id`

The default adapter logs to console and is ready to be swapped for ESC/POS.

## Documentation
See the full documentation set in `docs/`.
Key docs:
- `docs/BLUEPRINTS.md` — Blueprint/Attribute/Entry (dynamic models) system: API, UI paths, schema rules.
