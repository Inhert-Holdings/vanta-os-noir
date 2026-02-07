---
name: vanta-os-handbook
description: Quick-start guardrails for Vanta OS (POS/KDS/Admin) work in this repo. Use in any new chat to recall architecture, dynamic Blueprints system, shared UI components, branding/loading patterns, servers/ports, and file locations before making changes.
---

# Vanta OS Handbook

Use this skill at the start of any session touching the Vanta monorepo. It is a lightweight crib sheet so you don’t have to re-discover architecture, dynamic models, or UI patterns.

## Snapshot (keep in mind)
- Apps (ports): POS 3000, KDS 3001, Admin 3002, API 4000.
- Monorepo: `apps/{web-pos,kds,admin,server}`, packages: `packages/{ui,shared}`.
- Branding: “Vanta OS · Powered by Inhert Studio”; org badge shown in headers; use Glass/Glow components.
- Loading: reusable `RouteLoader` in `@vanta/ui`; per-app `loading.tsx` with elapsed timer.
- Design: “quiet luxury” black-glass, Manrope typography, gradient backgrounds.

## Dynamic data (Blueprints / Attributes / Entries)
- API: `apps/server/src/modules/meta.controller.ts`
  - `GET /meta/models` list
  - `POST /meta/models` create
  - `GET /meta/models/:idOrSlug` fetch blueprint (+fields)
  - `PATCH /meta/models/:idOrSlug` update
  - `POST /meta/models/:id/fields` add attribute (options/defaultValue JSON string)
  - `PATCH /meta/models/:id/fields/:fieldId` update attribute
  - `GET /meta/:slug/records` list entries
  - `POST /meta/:slug/records` create entry (type/required enforced)
- DB schema: Prisma models `MetaModel`, `MetaField`, `MetaRecord` (options/defaultValue/data stored as JSON strings for SQLite).
- Seed: `apps/server/prisma/seed.ts` → `seedMeta` creates example “Vendors” blueprint + sample entry.
- Admin UI paths:
  - `/models` (list/create blueprints)
  - `/models/[model]` (attributes)
  - `/models/[model]/records` (entries)
- Reference doc: `docs/BLUEPRINTS.md` (open when you need details).

## Core shared components (packages/ui)
- `AppShell`, `GlassPanel`, `GlowButton`, `Chip`, `StatCard`, `StatusHalo`, `OrgCard`, `Field`, `RouteLoader`.
- Styling tokens: `@vanta/ui/styles/tokens.css`, globals in each app import.
- For tables layout: status skins live in `apps/web-pos/app/tables/page.tsx`.

## Local-first + env
- Default DB: SQLite `dev.db`. Migrations/seeds run on server start.
- Switch to Postgres later via `prisma/schema.prisma` + `DATABASE_URL` (see README).
- .env example: root `.env.example` → copy to `apps/server/.env` for local dev.

## Quick start workflow
1) Start stack: `pnpm dev` (or individual dev scripts per app); verify ports above.
2) For schema/UI work: skim `docs/BLUEPRINTS.md` + relevant app file paths before coding.
3) Reuse shared components; keep branding line; keep loading overlay.
4) When adding fields/types: update `coerceValue` and Admin forms; keep JSON string storage.
5) Reset DB if needed: `pnpm reset:db`.

## When adding new UI/features
- Follow quiet-luxury glass style; keep Manrope headings; respect OrgBadge and footer branding.
- Avoid dense tables; prefer cards, chips, stacks, timelines.
- Keep loader visible ≥1.2s if adding route loaders.

## Notes
- Do not create extra skill docs—keep references in repo docs (`docs/BLUEPRINTS.md`, README).
- If you touch prompts/branding, ensure “Powered by Inhert Studio” appears in footer/print/export.
