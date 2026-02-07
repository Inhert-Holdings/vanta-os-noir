# Setup

## Prerequisites
- Node.js 18+ (LTS recommended)
- pnpm 9+

## Install
```
pnpm install
```

## Environment
Copy `.env.example` into `apps/server/.env`:
```
copy .env.example apps\server\.env
```

## Run Dev (one command)
```
pnpm dev
```

### URLs
- API: http://localhost:4000
- POS: http://localhost:3000
- KDS: http://localhost:3001
- Admin: http://localhost:3002

## Seeded Orgs + Credentials
- Orgs: Ruby's, SIP, Drip (select on login).
- Admin emails: `admin@rubys.local`, `admin@sip.local`, `admin@drip.local`
- Super admin: `admin@vanta.os`
- Default password: `vanta1234`
- POS/KDS PINs (per org): Admin `1111`, Waiters `2222`/`3333`, Kitchen `4444`, Super Admin `9000`

## Reset Database
```
pnpm reset:db
```

## Switch SQLite -> Postgres
1) Update `apps/server/prisma/schema.prisma` datasource provider to `postgresql`.
2) Update `DATABASE_URL` in `apps/server/.env`.
3) Run migrations:
```
pnpm --filter @vanta/server prisma:migrate
```
