# Contributing and Folder Conventions

## Folder Structure
- `apps/`
  - `web-pos/` POS UI
  - `kds/` Kitchen Display
  - `admin/` Admin console
  - `server/` API + realtime + printing
- `packages/`
  - `ui/` shared components and tokens
  - `shared/` shared types and Zod schemas
- `docs/` product + engineering documentation
- `tools/` scripts and tooling helpers
- `configs/` shared config (optional)

## UI Rules
- Use shared components from `packages/ui` first.
- Use micro labels (uppercase, tracking-widest, mono).
- Avoid new colors or fonts.

## Server Rules
- Validate inputs with Zod in `packages/shared`.
- Log critical actions with `AuditService`.
- Emit realtime events after state changes.

## Adding Features
1) Add or update DTOs in `packages/shared`.
2) Update server routes under `apps/server/src/modules`.
3) Update UI in the relevant app.
4) Update docs (`docs/04-api.md`, `docs/06-data-model.md`).

## Tooling
Add scripts to `tools/scripts` with clear names and README entries.
