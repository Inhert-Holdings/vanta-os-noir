# Vanta OS Overview

Vanta is a standalone brand name (not an acronym)—short, premium, and memorable for the hospitality OS. Vanta OS is a local-first restaurant operating system designed to run on a single Windows PC or laptop with minimal setup. It ships as a monorepo with dedicated apps for POS, Kitchen Display, and Admin, plus a NestJS server that provides the API, real-time events, and printing hooks.

## Goals
- Local-first MVP: SQLite by default, no cloud required.
- Business-friendly UX: clear labels, operational dashboards, and quick actions.
- Quiet-luxury design: obsidian surfaces, subtle glass, editorial typography.
- Real-time coordination: POS and KDS stay in sync via WebSockets.

## Apps
- `apps/web-pos` — waiter POS, table universe, order composer, billing.
- `apps/kds` — kitchen display system with timeline lanes.
- `apps/admin` — admin console for menu, tables, users, tax/service, reports.
- `apps/server` — NestJS API, websockets, printing, audit, reports.

## Packages
- `packages/ui` — shared UI components and tokens.
- `packages/shared` — shared types and Zod schemas.

## Quick Start
1) `copy .env.example apps\server\.env`
2) `pnpm install`
3) `pnpm dev`

See full setup in `docs/02-setup.md`.
