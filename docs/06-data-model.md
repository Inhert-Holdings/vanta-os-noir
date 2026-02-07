# Data Model (Prisma)

Core entities:
- Organization
- Branch, Area, Table
- Role, User
- Category, Item, ModifierGroup, ModifierOption, ItemModifierGroup
- Order, OrderItem, OrderItemModifier
- TaxRule, ServiceChargeRule
- Payment, Invoice
- Shift
- AuditLog

All operational records carry `orgId` for tenant isolation.

See `apps/server/prisma/schema.prisma` for authoritative schema.
