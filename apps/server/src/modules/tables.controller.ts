import { Body, Controller, Get, Headers, NotFoundException, Param, Patch, Post } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { EventsService } from "../events/events.service";
import { getTablesPayload } from "../common/payloads";
import { AuditService } from "./audit.service";
import { requireOrgFromHeaders, requireUserFromHeaders } from "../common/org";

@Controller("tables")
export class TablesController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventsService,
    private readonly audit: AuditService
  ) {}

  @Get()
  async list(@Headers() headers: Record<string, string | string[] | undefined>) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    return getTablesPayload(this.prisma, org.id);
  }

  @Get(":id")
  async get(@Headers() headers: Record<string, string | string[] | undefined>, @Param("id") id: string) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const table = await this.prisma.table.findFirst({
      where: { id, orgId: org.id },
      include: { area: true }
    });
    if (!table) throw new NotFoundException("Table not found");
    return { table };
  }

  @Patch(":id/assign")
  async assign(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("id") id: string,
    @Body() body: { waiterId: string }
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    const actor = await requireUserFromHeaders(this.prisma, headers, org.id);
    const waiter = await this.prisma.user.findFirst({
      where: { id: body.waiterId, orgId: org.id }
    });
    if (!waiter) throw new NotFoundException("Waiter not found");
    const before = await this.prisma.table.findFirst({ where: { id, orgId: org.id } });
    if (!before) throw new NotFoundException("Table not found");
    const table = await this.prisma.table.update({
      where: { id },
      data: { assignedWaiterId: body.waiterId }
    });

    await this.audit.log({
      orgId: org.id,
      actorId: actor.id,
      action: "table.assign",
      entity: "Table",
      entityId: id,
      before,
      after: table
    });

    const payload = await getTablesPayload(this.prisma, org.id);
    this.events.emitToOrg(org.id, "table.updated", payload.areas);

    return { table };
  }

  @Post(":id/close")
  async close(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("id") id: string
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const tableExists = await this.prisma.table.findFirst({ where: { id, orgId: org.id } });
    if (!tableExists) throw new NotFoundException("Table not found");
    const table = await this.prisma.table.update({
      where: { id },
      data: { status: "FREE", assignedWaiterId: null }
    });

    await this.prisma.order.updateMany({
      where: { tableId: id, orgId: org.id, status: { not: "CLOSED" } },
      data: { status: "CLOSED" }
    });

    const payload = await getTablesPayload(this.prisma, org.id);
    this.events.emitToOrg(org.id, "table.updated", payload.areas);

    return { table };
  }
}
