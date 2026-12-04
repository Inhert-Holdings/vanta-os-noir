import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  NotFoundException,
  Param,
  Patch,
  Post
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { EventsService } from "../events/events.service";
import { AuditService } from "./audit.service";
import { PrinterService } from "../printer/printer.service";
import {
  computeTotals,
  deriveOrderStatus,
  getKitchenPayload,
  getOrderPayload,
  getTablesPayload,
  nextItemStatus
} from "../common/payloads";
import { AddOrderItemSchema, CreateOrderSchema } from "@vanta/shared";
import { parseBody } from "../common/validate";
import { requireOrgFromHeaders, requireSuperPasscode, requireUserFromHeaders } from "../common/org";

@Controller("orders")
export class OrdersController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventsService,
    private readonly audit: AuditService,
    private readonly printer: PrinterService
  ) {}

  @Post()
  async create(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Body() body: { tableId?: string; orderType: "DINE_IN" | "TAKEAWAY"; waiterId?: string | null }
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const payload = parseBody(CreateOrderSchema, {
      tableId: body.tableId ?? null,
      orderType: body.orderType,
      waiterId: body.waiterId ?? null
    });

    if (payload.tableId) {
      const table = await this.prisma.table.findFirst({
        where: { id: payload.tableId, orgId: org.id }
      });
      if (!table) throw new NotFoundException("Table not found");
    }
    if (payload.waiterId) {
      const waiter = await this.prisma.user.findFirst({
        where: { id: payload.waiterId, orgId: org.id }
      });
      if (!waiter) throw new NotFoundException("Waiter not found");
    }
    const order = await this.prisma.order.create({
      data: {
        orgId: org.id,
        tableId: payload.tableId ?? null,
        orderType: payload.orderType,
        waiterId: payload.waiterId ?? null
      }
    });

    if (payload.tableId) {
      await this.prisma.table.update({
        where: { id: payload.tableId },
        data: { status: "OCCUPIED" }
      });
    }

    await this.broadcastAll(org.id, order.id);

    return { order: await getOrderPayload(this.prisma, order.id, org.id) };
  }

  @Patch(":id")
  async updateOrder(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("id") id: string,
    @Body() body: { orderType?: "DINE_IN" | "TAKEAWAY" }
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    const user = await requireUserFromHeaders(this.prisma, headers, org.id);
    const existing = await this.prisma.order.findFirst({
      where: { id, orgId: org.id },
      include: { items: { select: { id: true } } }
    });
    if (!existing) throw new NotFoundException("Order not found");
    if (body.orderType && body.orderType !== existing.orderType && existing.items.length > 0) {
      requireSuperPasscode(headers, { allowSuperAdmin: true, isSuperAdmin: user.isSuperAdmin });
    }

    const order = await this.prisma.order.update({
      where: { id },
      data: { orderType: body.orderType }
    });

    if (body.orderType && body.orderType !== existing.orderType) {
      await this.audit.log({
        orgId: org.id,
        actorId: user.id,
        action: "order.type.change",
        entity: "Order",
        entityId: order.id,
        before: { orderType: existing.orderType },
        after: { orderType: order.orderType }
      });
    }

    await this.broadcastAll(org.id, order.id);

    return { order: await getOrderPayload(this.prisma, order.id, org.id) };
  }

  @Get("by-table/:tableId")
  async getByTable(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("tableId") tableId: string
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const order = await this.prisma.order.findFirst({
      where: {
        orgId: org.id,
        tableId,
        status: { not: "CLOSED" }
      },
      orderBy: { createdAt: "desc" }
    });

    if (!order) return { order: null };

    return { order: await getOrderPayload(this.prisma, order.id, org.id) };
  }

  @Get(":id")
  async get(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("id") id: string
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const payload = await getOrderPayload(this.prisma, id, org.id);
    if (!payload) throw new NotFoundException("Order not found");
    return { order: payload };
  }

  @Post(":id/items")
  async addItem(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("id") orderId: string,
    @Body() body: { itemId: string; qty: number; notes?: string; modifierOptionIds?: string[] }
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const payload = parseBody(AddOrderItemSchema, body);
    const order = await this.prisma.order.findFirst({ where: { id: orderId, orgId: org.id } });
    if (!order) throw new NotFoundException("Order not found");

    const item = await this.prisma.item.findFirst({
      where: { id: payload.itemId, orgId: org.id }
    });
    if (!item) throw new NotFoundException("Item not found");

    const orderItem = await this.prisma.orderItem.create({
      data: {
        orgId: org.id,
        orderId,
        itemId: item.id,
        name: item.name,
        priceCents: item.priceCents,
        qty: payload.qty ?? 1,
        notes: payload.notes
      }
    });

    if (payload.modifierOptionIds?.length) {
      const options = await this.prisma.modifierOption.findMany({
        where: { id: { in: payload.modifierOptionIds }, orgId: org.id }
      });
      for (const option of options) {
        await this.prisma.orderItemModifier.create({
          data: {
            orgId: org.id,
            orderItemId: orderItem.id,
            modifierOptionId: option.id,
            name: option.name,
            priceCents: option.priceCents
          }
        });
      }
    }

    if (order.tableId) {
      await this.prisma.table.update({
        where: { id: order.tableId },
        data: { status: "OCCUPIED" }
      });
    }

    await this.broadcastAll(org.id, orderId);

    return { order: await getOrderPayload(this.prisma, orderId, org.id) };
  }

  @Patch(":id/items/:itemId")
  async updateItem(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("id") orderId: string,
    @Param("itemId") itemId: string,
    @Body() body: { qty?: number; status?: string; notes?: string | null }
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    const user = await requireUserFromHeaders(this.prisma, headers, org.id);
    const existing = await this.prisma.orderItem.findFirst({
      where: { id: itemId, orderId, orgId: org.id }
    });
    if (!existing) throw new NotFoundException("Item not found");

    const isQtyDecrease = typeof body.qty === "number" && body.qty < existing.qty;
    const isNotesChange = typeof body.notes !== "undefined" && body.notes !== existing.notes;
    if (isQtyDecrease || isNotesChange) {
      requireSuperPasscode(headers, { allowSuperAdmin: true, isSuperAdmin: user.isSuperAdmin });
    }

    await this.prisma.orderItem.update({
      where: { id: itemId },
      data: {
        qty: body.qty,
        status: body.status as any,
        notes: body.notes
      }
    });

    if (isQtyDecrease || isNotesChange) {
      await this.audit.log({
        orgId: org.id,
        actorId: user.id,
        action: "item.update",
        entity: "OrderItem",
        entityId: itemId,
        before: existing,
        after: { qty: body.qty ?? existing.qty, notes: typeof body.notes === "undefined" ? existing.notes : body.notes }
      });
    }

    await this.broadcastAll(org.id, orderId);
    return { order: await getOrderPayload(this.prisma, orderId, org.id) };
  }

  @Delete(":id/items/:itemId")
  async removeItem(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("id") orderId: string,
    @Param("itemId") itemId: string
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    const actor = await requireUserFromHeaders(this.prisma, headers, org.id);
    requireSuperPasscode(headers, { allowSuperAdmin: true, isSuperAdmin: actor.isSuperAdmin });
    const order = await this.prisma.order.findFirst({ where: { id: orderId, orgId: org.id } });
    if (!order) throw new NotFoundException("Order not found");
    const before = await this.prisma.orderItem.findFirst({
      where: { id: itemId, orderId, orgId: org.id }
    });
    if (!before) throw new NotFoundException("Item not found");
    await this.prisma.orderItemModifier.deleteMany({ where: { orderItemId: itemId, orgId: org.id } });
    await this.prisma.orderItem.delete({ where: { id: itemId } });

    await this.audit.log({
      orgId: org.id,
      actorId: actor.id,
      action: "item.void",
      entity: "OrderItem",
      entityId: itemId,
      before
    });

    await this.broadcastAll(org.id, orderId);
    return { order: await getOrderPayload(this.prisma, orderId, org.id) };
  }

  @Post(":id/send")
  async sendToKitchen(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("id") orderId: string
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const existing = await this.prisma.order.findFirst({ where: { id: orderId, orgId: org.id } });
    if (!existing) throw new NotFoundException("Order not found");
    const order = await this.prisma.order.update({
      where: { id: orderId },
      data: { status: "SENT" }
    });

    await this.prisma.orderItem.updateMany({
      where: { orderId, status: "NEW" },
      data: { status: "NEW" }
    });

    if (order.tableId) {
      await this.prisma.table.update({
        where: { id: order.tableId },
        data: { status: "SENT_TO_KITCHEN" }
      });
    }

    await this.broadcastAll(org.id, orderId);
    return { order: await getOrderPayload(this.prisma, orderId, org.id) };
  }

  @Post(":id/items/:itemId/bump")
  async bumpItem(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("id") orderId: string,
    @Param("itemId") itemId: string
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const item = await this.prisma.orderItem.findFirst({
      where: { id: itemId, orderId, orgId: org.id }
    });
    if (!item) throw new NotFoundException("Item not found");

    await this.prisma.orderItem.update({
      where: { id: itemId },
      data: { status: nextItemStatus(item.status) }
    });

    const items = await this.prisma.orderItem.findMany({ where: { orderId, orgId: org.id } });
    const status = deriveOrderStatus(items);

    const existingOrder = await this.prisma.order.findFirst({
      where: { id: orderId, orgId: org.id }
    });
    if (!existingOrder) throw new NotFoundException("Order not found");
    const order = await this.prisma.order.update({
      where: { id: orderId },
      data: { status }
    });

    if (order.tableId) {
      const tableStatus = status === "READY" ? "READY" : status === "BILLING" ? "BILLING" : "SENT_TO_KITCHEN";
      await this.prisma.table.update({
        where: { id: order.tableId },
        data: { status: tableStatus }
      });
    }

    await this.broadcastAll(org.id, orderId);
    return { order: await getOrderPayload(this.prisma, orderId, org.id) };
  }

  @Post(":id/pay")
  async pay(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("id") orderId: string,
    @Body() body: { method: "CASH" | "CARD"; amountCents?: number }
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: { include: { modifiers: true } },
        table: true
      }
    });

    if (!order || order.orgId !== org.id) throw new NotFoundException("Order not found");

    const taxRule = await this.prisma.taxRule.findFirst({
      where: { active: true, orgId: org.id }
    });
    const serviceRule = await this.prisma.serviceChargeRule.findFirst({
      where: { active: true, orgId: org.id }
    });

    const totals = computeTotals({
      items: order.items.map((item) => ({
        priceCents: item.priceCents,
        qty: item.qty,
        modifiers: item.modifiers
      })),
      taxRule,
      serviceRule,
      orderType: order.orderType
    });

    const invoice = await this.prisma.invoice.upsert({
      where: { orderId },
      update: {
        subtotalCents: totals.subtotalCents,
        discountCents: totals.discountCents,
        taxTotalCents: totals.taxTotalCents,
        serviceTotalCents: totals.serviceTotalCents,
        totalCents: totals.totalCents,
        status: "PAID"
      },
      create: {
        orgId: org.id,
        orderId,
        subtotalCents: totals.subtotalCents,
        discountCents: totals.discountCents,
        taxTotalCents: totals.taxTotalCents,
        serviceTotalCents: totals.serviceTotalCents,
        totalCents: totals.totalCents,
        status: "PAID"
      }
    });

    const paymentAmount = body.amountCents ?? totals.totalCents;
    await this.prisma.payment.create({
      data: {
        orgId: org.id,
        orderId,
        method: body.method,
        amountCents: paymentAmount
      }
    });

    await this.prisma.order.update({
      where: { id: orderId },
      data: { status: "CLOSED" }
    });

    if (order.tableId) {
      await this.prisma.table.update({
        where: { id: order.tableId },
        data: { status: "FREE" }
      });
    }

    await this.printer.printInvoice({
      orderId,
      tableName: order.table?.name ?? null,
      totalCents: invoice.totalCents,
      items: order.items.map((item) => ({
        name: item.name,
        qty: item.qty,
        priceCents: item.priceCents
      }))
    });

    await this.broadcastAll(org.id, orderId);

    return { invoice };
  }

  @Post(":id/refund")
  async refund(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("id") orderId: string,
    @Body() body: { actorId: string; reason?: string }
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    const actor = await requireUserFromHeaders(this.prisma, headers, org.id);
    requireSuperPasscode(headers, { allowSuperAdmin: true, isSuperAdmin: actor.isSuperAdmin });
    const invoice = await this.prisma.invoice.findFirst({
      where: { orderId, orgId: org.id }
    });
    await this.audit.log({
      orgId: org.id,
      actorId: actor.id,
      action: "payment.refund",
      entity: "Invoice",
      entityId: invoice?.id ?? orderId,
      before: invoice,
      after: { status: "REFUND_REQUESTED", reason: body.reason }
    });

    return { status: "logged" };
  }

  private async broadcastAll(orgId: string, orderId?: string) {
    const tablesPayload = await getTablesPayload(this.prisma, orgId);
    this.events.emitToOrg(orgId, "table.updated", tablesPayload.areas);

    const kitchenPayload = await getKitchenPayload(this.prisma, orgId);
    this.events.emitToOrg(orgId, "kitchen.updated", kitchenPayload);

    if (orderId) {
      const orderPayload = await getOrderPayload(this.prisma, orderId, orgId);
      if (orderPayload) {
        this.events.emitToOrg(orgId, "order.updated", orderPayload);
      }
    }
  }
}
