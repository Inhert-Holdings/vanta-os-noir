import { Controller, Get, Headers, Query } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { requireOrgFromHeaders, requireUserFromHeaders } from "../common/org";

@Controller("reports")
export class ReportsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("daily")
  async daily(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Query("date") date?: string
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const targetDate = date ? new Date(`${date}T00:00:00`) : new Date();
    const start = new Date(targetDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(targetDate);
    end.setHours(23, 59, 59, 999);

    const orders = await this.prisma.order.findMany({
      where: {
        orgId: org.id,
        status: "CLOSED",
        updatedAt: { gte: start, lte: end }
      },
      include: {
        items: true,
        payments: true,
        invoice: true,
        waiter: true
      }
    });

    const totalSalesCents = orders.reduce(
      (sum, order) => sum + (order.invoice?.totalCents ?? 0),
      0
    );

    const paymentTotals = orders.flatMap((order) => order.payments).reduce(
      (acc, payment) => {
        acc[payment.method] = (acc[payment.method] ?? 0) + payment.amountCents;
        return acc;
      },
      {} as Record<string, number>
    );

    const taxCollectedCents = orders.reduce(
      (sum, order) => sum + (order.invoice?.taxTotalCents ?? 0),
      0
    );

    const itemMap = new Map<string, { itemId: string; name: string; qty: number; totalCents: number }>();
    orders.forEach((order) => {
      order.items.forEach((item) => {
        const existing = itemMap.get(item.itemId) ?? {
          itemId: item.itemId,
          name: item.name,
          qty: 0,
          totalCents: 0
        };
        existing.qty += item.qty;
        existing.totalCents += item.qty * item.priceCents;
        itemMap.set(item.itemId, existing);
      });
    });

    const topItems = Array.from(itemMap.values())
      .sort((a, b) => b.totalCents - a.totalCents)
      .slice(0, 5);

    const waiterMap = new Map<string, { waiterId: string; name: string; totalCents: number }>();
    orders.forEach((order) => {
      if (!order.waiter) return;
      const existing = waiterMap.get(order.waiterId ?? "") ?? {
        waiterId: order.waiterId ?? "",
        name: order.waiter.name,
        totalCents: 0
      };
      existing.totalCents += order.invoice?.totalCents ?? 0;
      waiterMap.set(order.waiterId ?? "", existing);
    });

    return {
      date: start.toISOString().slice(0, 10),
      totalSalesCents,
      payments: {
        CASH: paymentTotals.CASH ?? 0,
        CARD: paymentTotals.CARD ?? 0
      },
      taxCollectedCents,
      topItems,
      waiterTotals: Array.from(waiterMap.values())
    };
  }
}
