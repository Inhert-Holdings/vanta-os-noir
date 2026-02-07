import { Controller, Headers, NotFoundException, Param, Post } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { PrinterService } from "../printer/printer.service";
import { computeTotals } from "../common/payloads";
import { requireOrgFromHeaders, requireUserFromHeaders } from "../common/org";

@Controller("print")
export class PrintController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly printer: PrinterService
  ) {}

  @Post("order/:id")
  async printOrder(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("id") id: string
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const order = await this.prisma.order.findUnique({
      where: { id },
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

    await this.printer.printInvoice({
      orderId: order.id,
      tableName: order.table?.name ?? null,
      totalCents: totals.totalCents,
      items: order.items.map((item) => ({
        name: item.name,
        qty: item.qty,
        priceCents: item.priceCents
      }))
    });

    return { status: "printed" };
  }
}
