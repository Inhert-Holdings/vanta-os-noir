# Realtime Events

Socket.IO server runs with the NestJS app.

## Events
- `table.updated` — payload: areas + tables
- `order.updated` — payload: single order
- `kitchen.updated` — payload: KDS lanes

## Usage
- POS and KDS connect to `NEXT_PUBLIC_WS_URL`.
- Clients include `orgId` in the Socket.IO query to join their tenant room.
- Events are broadcast on order/table changes.
