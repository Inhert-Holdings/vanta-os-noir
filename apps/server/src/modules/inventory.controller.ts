import { Body, Controller, Headers, Post } from "@nestjs/common";
import { AuditService } from "./audit.service";
import { requireOrgFromHeaders, requireUserFromHeaders } from "../common/org";
import { PrismaService } from "../prisma/prisma.service";

@Controller("inventory")
export class InventoryController {
  constructor(
    private readonly audit: AuditService,
    private readonly prisma: PrismaService
  ) {}

  @Post("adjust")
  async adjust(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Body() body: { actorId?: string; sku?: string; delta?: number }
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    const actor = await requireUserFromHeaders(this.prisma, headers, org.id);
    await this.audit.log({
      orgId: org.id,
      actorId: actor.id,
      action: "inventory.adjust",
      entity: "Inventory",
      entityId: body.sku ?? "unknown",
      after: { delta: body.delta ?? 0 }
    });

    return { status: "logged" };
  }
}
