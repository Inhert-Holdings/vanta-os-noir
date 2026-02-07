import { z } from "zod";

export const RoleNameSchema = z.enum([
  "OWNER",
  "MANAGER",
  "CASHIER",
  "WAITER",
  "KITCHEN",
  "INVENTORY"
]);
export type RoleName = z.infer<typeof RoleNameSchema>;

export const TableStatusSchema = z.enum([
  "FREE",
  "OCCUPIED",
  "SENT_TO_KITCHEN",
  "READY",
  "BILLING"
]);
export type TableStatus = z.infer<typeof TableStatusSchema>;

export const OrderStatusSchema = z.enum([
  "OPEN",
  "SENT",
  "READY",
  "BILLING",
  "CLOSED"
]);
export type OrderStatus = z.infer<typeof OrderStatusSchema>;

export const OrderTypeSchema = z.enum(["DINE_IN", "TAKEAWAY"]);
export type OrderType = z.infer<typeof OrderTypeSchema>;

export const OrderItemStatusSchema = z.enum([
  "NEW",
  "PREPARING",
  "READY",
  "SERVED"
]);
export type OrderItemStatus = z.infer<typeof OrderItemStatusSchema>;

export const PaymentMethodSchema = z.enum(["CASH", "CARD"]);
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;

export const InvoiceStatusSchema = z.enum(["UNPAID", "PAID"]);
export type InvoiceStatus = z.infer<typeof InvoiceStatusSchema>;

export const IdSchema = z.string().min(1);

export const OrganizationSchema = z.object({
  id: IdSchema,
  name: z.string(),
  slug: z.string()
});

export const UserSchema = z.object({
  id: IdSchema,
  name: z.string(),
  role: RoleNameSchema,
  pin: z.string().min(3),
  orgId: IdSchema,
  email: z.string().email().nullable().optional(),
  isSuperAdmin: z.boolean().optional()
});

export const UserPublicSchema = UserSchema.omit({ pin: true });

export const LoginRequestSchema = z.object({
  pin: z.string().min(3),
  orgId: IdSchema.optional(),
  orgSlug: z.string().optional()
});

export const AdminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
  orgId: IdSchema.optional(),
  orgSlug: z.string().optional()
});

export const BranchSchema = z.object({
  id: IdSchema,
  name: z.string()
});

export const AreaSchema = z.object({
  id: IdSchema,
  name: z.string(),
  branchId: IdSchema
});

export const TableSchema = z.object({
  id: IdSchema,
  name: z.string(),
  status: TableStatusSchema,
  areaId: IdSchema,
  assignedWaiterId: IdSchema.nullable(),
  orderId: IdSchema.nullable().optional()
});

export const ModifierOptionSchema = z.object({
  id: IdSchema,
  name: z.string(),
  priceCents: z.number().int()
});

export const ModifierGroupSchema = z.object({
  id: IdSchema,
  name: z.string(),
  minSelect: z.number().int(),
  maxSelect: z.number().int(),
  options: z.array(ModifierOptionSchema)
});

export const ItemSchema = z.object({
  id: IdSchema,
  name: z.string(),
  description: z.string().nullable(),
  priceCents: z.number().int(),
  active: z.boolean(),
  categoryId: IdSchema,
  modifierGroups: z.array(ModifierGroupSchema)
});

export const CategorySchema = z.object({
  id: IdSchema,
  name: z.string(),
  sortOrder: z.number().int(),
  items: z.array(ItemSchema)
});

export const MenuResponseSchema = z.object({
  categories: z.array(CategorySchema)
});

export const OrderItemModifierSchema = z.object({
  id: IdSchema,
  name: z.string(),
  priceCents: z.number().int()
});

export const OrderItemSchema = z.object({
  id: IdSchema,
  itemId: IdSchema,
  name: z.string(),
  qty: z.number().int(),
  priceCents: z.number().int(),
  status: OrderItemStatusSchema,
  notes: z.string().nullable(),
  modifiers: z.array(OrderItemModifierSchema)
});

export const OrderSchema = z.object({
  id: IdSchema,
  tableId: IdSchema.nullable(),
  orderType: OrderTypeSchema,
  status: OrderStatusSchema,
  waiterId: IdSchema.nullable(),
  items: z.array(OrderItemSchema),
  createdAt: z.string(),
  updatedAt: z.string()
});

export const CreateOrderSchema = z.object({
  tableId: IdSchema.nullable(),
  orderType: OrderTypeSchema,
  waiterId: IdSchema.nullable()
});

export const AddOrderItemSchema = z.object({
  itemId: IdSchema,
  qty: z.number().int().min(1).default(1),
  notes: z.string().optional(),
  modifierOptionIds: z.array(IdSchema).optional()
});

export const UpdateOrderItemSchema = z.object({
  qty: z.number().int().min(1).optional(),
  status: OrderItemStatusSchema.optional(),
  notes: z.string().nullable().optional(),
  modifierOptionIds: z.array(IdSchema).optional()
});

export const PaymentSchema = z.object({
  id: IdSchema,
  orderId: IdSchema,
  method: PaymentMethodSchema,
  amountCents: z.number().int(),
  createdAt: z.string()
});

export const InvoiceSchema = z.object({
  id: IdSchema,
  orderId: IdSchema,
  subtotalCents: z.number().int(),
  discountCents: z.number().int(),
  taxTotalCents: z.number().int(),
  serviceTotalCents: z.number().int(),
  totalCents: z.number().int(),
  status: InvoiceStatusSchema
});

export const ReportDailySchema = z.object({
  date: z.string(),
  totalSalesCents: z.number().int(),
  payments: z.record(PaymentMethodSchema, z.number().int()),
  taxCollectedCents: z.number().int(),
  topItems: z.array(
    z.object({
      itemId: IdSchema,
      name: z.string(),
      qty: z.number().int(),
      totalCents: z.number().int()
    })
  ),
  waiterTotals: z.array(
    z.object({
      waiterId: IdSchema,
      name: z.string(),
      totalCents: z.number().int()
    })
  )
});

export const AuditLogSchema = z.object({
  id: IdSchema,
  actorId: IdSchema,
  action: z.string(),
  entity: z.string(),
  entityId: z.string(),
  beforeJson: z.string().nullable(),
  afterJson: z.string().nullable(),
  createdAt: z.string()
});

export type User = z.infer<typeof UserSchema>;
export type UserPublic = z.infer<typeof UserPublicSchema>;
export type Organization = z.infer<typeof OrganizationSchema>;
export type Table = z.infer<typeof TableSchema>;
export type Order = z.infer<typeof OrderSchema>;
export type OrderItem = z.infer<typeof OrderItemSchema>;
export type Category = z.infer<typeof CategorySchema>;
export type ReportDaily = z.infer<typeof ReportDailySchema>;
export type AuditLog = z.infer<typeof AuditLogSchema>;
