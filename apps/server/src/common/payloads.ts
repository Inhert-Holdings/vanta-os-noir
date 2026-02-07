import type { PrismaService } from "../prisma/prisma.service";
import type { OrderItemStatus, OrderStatus, OrderType } from "@vanta/shared";

const orderItemStatusValues: OrderItemStatus[] = [
  "NEW",
  "PREPARING",
  "READY",
  "SERVED"
];

const orderTypeValues: OrderType[] = ["DINE_IN", "TAKEAWAY"];

export function asOrderItemStatus(value: string): OrderItemStatus {
  return (orderItemStatusValues.includes(value as OrderItemStatus)
    ? (value as OrderItemStatus)
    : "NEW");
}

export function asOrderType(value: string): OrderType {
  return (orderTypeValues.includes(value as OrderType)
    ? (value as OrderType)
    : "DINE_IN");
}

export async function getTablesPayload(prisma: PrismaService, orgId: string) {
  const areas = await prisma.area.findMany({
    where: { orgId },
    include: {
      tables: true
    },
    orderBy: { name: "asc" }
  });

  const openOrders = await prisma.order.findMany({
    where: {
      orgId,
      tableId: { not: null },
      status: { not: "CLOSED" }
    },
    select: {
      id: true,
      tableId: true
    }
  });

  const orderMap = new Map(openOrders.map((order) => [order.tableId!, order.id]));

  const waiters = await prisma.user.findMany({
    where: { orgId, role: { name: "WAITER" } },
    select: { id: true, name: true }
  });

  return {
    areas: areas.map((area) => ({
      id: area.id,
      name: area.name,
      tables: area.tables.map((table) => ({
        id: table.id,
        name: table.name,
        status: table.status,
        areaId: table.areaId,
        assignedWaiterId: table.assignedWaiterId,
        orderId: orderMap.get(table.id) ?? null
      }))
    })),
    waiters
  };
}

export async function getKitchenPayload(prisma: PrismaService, orgId: string) {
  const orders = await prisma.order.findMany({
    where: {
      orgId,
      status: { in: ["SENT", "READY", "BILLING"] }
    },
    include: {
      table: true,
      items: {
        include: { modifiers: true }
      }
    },
    orderBy: { createdAt: "asc" }
  });

  return orders.map((order) => ({
    orderId: order.id,
    tableName: order.table?.name ?? null,
    createdAt: order.createdAt,
    items: order.items.map((item) => ({
      id: item.id,
      name: item.name,
      qty: item.qty,
      status: item.status,
      notes: item.notes,
      modifiers: item.modifiers.map((mod) => ({ name: mod.name }))
    }))
  }));
}

export async function getOrderPayload(prisma: PrismaService, orderId: string, orgId: string) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, orgId },
    include: {
      items: {
        include: { modifiers: true }
      }
    }
  });

  if (!order) return null;

  return {
    id: order.id,
    tableId: order.tableId,
    orderType: order.orderType,
    status: order.status,
    waiterId: order.waiterId,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    items: order.items.map((item) => ({
      id: item.id,
      itemId: item.itemId,
      name: item.name,
      qty: item.qty,
      priceCents: item.priceCents,
      status: item.status,
      notes: item.notes,
      modifiers: item.modifiers.map((mod) => ({
        id: mod.id,
        name: mod.name,
        priceCents: mod.priceCents
      }))
    }))
  };
}

export function computeTotals({
  items,
  taxRule,
  serviceRule,
  orderType
}: {
  items: { priceCents: number; qty: number; modifiers: { priceCents: number }[] }[];
  taxRule?: { rate: number; inclusive: boolean } | null;
  serviceRule?: { rate: number; dineInOnly: boolean } | null;
  orderType: OrderType | string;
}) {
  const resolvedOrderType = asOrderType(orderType);
  const subtotalCents = items.reduce((sum, item) => {
    const modifierTotal = item.modifiers.reduce((acc, mod) => acc + mod.priceCents, 0);
    return sum + (item.priceCents + modifierTotal) * item.qty;
  }, 0);

  const discountCents = 0;

  let taxTotalCents = 0;
  if (taxRule && taxRule.rate > 0) {
    if (taxRule.inclusive) {
      taxTotalCents = Math.round(subtotalCents - subtotalCents / (1 + taxRule.rate));
    } else {
      taxTotalCents = Math.round(subtotalCents * taxRule.rate);
    }
  }

  let serviceTotalCents = 0;
  if (serviceRule && serviceRule.rate > 0) {
    if (!serviceRule.dineInOnly || resolvedOrderType === "DINE_IN") {
      serviceTotalCents = Math.round(subtotalCents * serviceRule.rate);
    }
  }

  const totalCents = taxRule?.inclusive
    ? subtotalCents + serviceTotalCents - discountCents
    : subtotalCents + taxTotalCents + serviceTotalCents - discountCents;

  return {
    subtotalCents,
    discountCents,
    taxTotalCents,
    serviceTotalCents,
    totalCents
  };
}

export function nextItemStatus(status: OrderItemStatus | string) {
  switch (asOrderItemStatus(status)) {
    case "NEW":
      return "PREPARING";
    case "PREPARING":
      return "READY";
    case "READY":
      return "SERVED";
    default:
      return "SERVED";
  }
}

export function deriveOrderStatus(items: { status: OrderItemStatus | string }[]) {
  const statuses = items.map((item) => asOrderItemStatus(item.status));
  if (statuses.every((status) => status === "SERVED")) {
    return "BILLING" as OrderStatus;
  }
  if (statuses.every((status) => status === "READY" || status === "SERVED")) {
    return "READY" as OrderStatus;
  }
  return "SENT" as OrderStatus;
}
