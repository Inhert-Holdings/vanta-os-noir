# Architecture

## Runtime Topology
- Local machine runs four processes during development:
  - `apps/server` (NestJS, API + WebSockets)
  - `apps/web-pos` (Next.js)
  - `apps/kds` (Next.js)
  - `apps/admin` (Next.js)

## Data Flow
1) POS or Admin sends API requests to the server.
2) Server writes to SQLite via Prisma.
3) Server broadcasts events via Socket.IO.
4) POS and KDS update in real time.

## Real-Time Events
- `table.updated` — broadcast when table status changes.
- `order.updated` — broadcast when order changes.
- `kitchen.updated` — broadcast for KDS lanes.

## Local-First
- SQLite by default via Prisma.
- Auto db push + seed on first run.
- Optional Postgres later (see `docs/02-setup.md`).

## Printing
- Printer adapter interface in `apps/server/src/printer`.
- Default adapter logs to console for MVP.

## Audit Logging
- Critical actions are logged to `AuditLog` table.
- Use `AuditService` for consistent logging.

## Folder Map
See `docs/08-contributing.md` for folder conventions.
