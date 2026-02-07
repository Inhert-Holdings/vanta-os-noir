# Blueprints / Attributes / Entries

Business-friendly dynamic data layer for Vanta OS. Use this guide whenever you add or extend configurable models so new work stays consistent.

## Vocabulary
- **Blueprint** (was “model”): a business object definition, e.g., Vendors.
- **Attribute** (was “field”): typed property on a blueprint.
- **Entry** (was “record”): data row for a blueprint, e.g., one vendor.

## Where things live
- API: `apps/server/src/modules/meta.controller.ts`
- Database schema: Prisma models `MetaModel`, `MetaField`, `MetaRecord` in `prisma/schema.prisma`
- Seed data: `apps/server/prisma/seed.ts` → `seedMeta`
- Admin UI: `apps/admin/app/models` (list, blueprint detail, entries)
- Shared branding: `packages/ui` components (GlassPanel, GlowButton, etc.)

## Data model (SQLite friendly)
- `MetaModel`: org-scoped blueprint; slug derived from name; `label` is the display name.
- `MetaField`: attribute definition. `options` and `defaultValue` are JSON **strings** (SQLite limitation) that are parsed in the controller.
- `MetaRecord`: entry data stored as JSON **string**; parsed on read. `seq` auto-increments per blueprint (`{SLUG}-00X`).

## API contract (NestJS)
- `GET /meta/models` — list blueprints (org/user required via headers).
- `POST /meta/models` — create blueprint. Body: `{ name, label?, category?, icon? }`.
- `GET /meta/models/:idOrSlug` — fetch blueprint + attributes.
- `PATCH /meta/models/:idOrSlug` — update blueprint (keeps slug in sync with name).
- `POST /meta/models/:id/fields` — add attribute. For select types, send `{ options: { values: [...] } }`.
- `PATCH /meta/models/:id/fields/:fieldId` — update attribute (options/defaultValue are JSON-stringified).
- `GET /meta/:slug/records` — list entries + fields.
- `POST /meta/:slug/records` — create entry. Body: `{ data: {...}, status?, seq? }`. Required attributes enforced; type coercion for number/money/boolean/date/select/multi-select.

Headers: use existing org/user auth headers (set by Admin session). Payload validation is via zod.

## UI flows (Admin)
- List/create: `/models`
- Blueprint detail & attributes: `/models/[model]`
- Entries for a blueprint: `/models/[model]/records`
Labels/counts use “Blueprints / Attributes / Entries” copy; keep it consistent when adding UI.

## Adding a new blueprint
1) Create via Admin UI or `POST /meta/models`.
2) Add attributes via UI (or API). For selects, comma-separate options; they are stored as JSON string.
3) Create entries in UI; validation and sequencing handled server-side.

## Extending
- New attribute types: extend `createFieldSchema`, `coerceValue`, and the Admin entry form switch.
- Business naming: keep the “Blueprint / Attribute / Entry” terminology.
- Serialization: keep options/defaultValue/data as JSON strings; parse with `parseJsonSafe`.

## Seeding
- Seed adds “Vendors” blueprint with sample entry. To adjust, edit `seedMeta` in `apps/server/prisma/seed.ts`.
- Reset & reseed: `pnpm --filter @vanta/server db:reset`.

## Testing checklist
- Run `pnpm --filter @vanta/server dev` and `pnpm --filter @vanta/admin dev`.
- Create a blueprint, add attributes (text, number, select), create an entry, and confirm it appears under Recent Entries.
- Verify print/branding unaffected.

