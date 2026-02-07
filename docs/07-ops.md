# Operations

## Seed Data
Seeded on first run:
- 1 branch, 2 areas, 12 tables
- 1 owner, 2 waiters, 1 kitchen user (PINs)
- 4 categories, 20 items, 4 modifier groups
- 1 tax rule, 1 service rule

## PINs
- Owner: 1111
- Waiter: 2222
- Waiter: 3333
- Kitchen: 4444

## Backups
SQLite file: `apps/server/dev.db`
- Copy this file for backups.

## Printer Adapter
Default adapter logs to console. Swap in ESC/POS by implementing `PrinterAdapter`.
