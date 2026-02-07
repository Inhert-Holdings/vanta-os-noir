# API Reference

Base URL: `http://localhost:4000`

## Tenant Headers
All non-auth endpoints require:
- `x-org-id` (or `x-org-slug`)
- `x-user-id`

## Organizations
- `GET /orgs` — list organizations

## Auth
- `POST /auth/pin` — PIN login
- `POST /auth/login` — admin email/password login

## Tables
- `GET /tables` — areas + tables + waiters
- `GET /tables/:id` — single table
- `PATCH /tables/:id/assign` — assign waiter
- `POST /tables/:id/close` — close table

## Menu
- `GET /menu` — categories + items + modifier groups
- `PATCH /menu/items/:id` — update price (logs audit)

## Orders
- `POST /orders` — create order
- `GET /orders/:id` — order detail
- `GET /orders/by-table/:tableId` — current order for table
- `PATCH /orders/:id` — update order type
- `POST /orders/:id/items` — add item
- `PATCH /orders/:id/items/:itemId` — update item
- `DELETE /orders/:id/items/:itemId` — remove item
- `POST /orders/:id/send` — send to kitchen
- `POST /orders/:id/items/:itemId/bump` — advance item status
- `POST /orders/:id/pay` — payment + invoice
- `POST /orders/:id/refund` — log refund (audit)

## Kitchen
- `GET /kitchen` — KDS lanes

## Tax & Service
- `GET /tax-service`

## Reports
- `GET /reports/daily?date=YYYY-MM-DD`

## Audit
- `GET /audit`

## Printing
- `POST /print/order/:id`

## Inventory (stub)
- `POST /inventory/adjust`

## Shift (stub)
- `POST /shift/close`
