import { Body, Controller, Headers, NotFoundException, Post } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "./audit.service";
import { requireOrgFromHeaders, requireUserFromHeaders } from "../common/org";

@Controller("shift")
export class ShiftController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  @Post("close")
  async close(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Body() body: { actorId?: string; shiftId?: string }
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    const actor = await requireUserFromHeaders(this.prisma, headers, org.id);
    let shift;
    if (body.shiftId) {
      const existing = await this.prisma.shift.findFirst({
        where: { id: body.shiftId, orgId: org.id }
      });
      if (!existing) throw new NotFoundException("Shift not found");
      shift = await this.prisma.shift.update({
        where: { id: body.shiftId },
        data: { closedAt: new Date(), closedById: actor.id }
      });
    } else {
      shift = await this.prisma.shift.create({
        data: { orgId: org.id, closedAt: new Date(), closedById: actor.id }
      });
    }

    await this.audit.log({
      orgId: org.id,
      actorId: actor.id,
      action: "shift.close",
      entity: "Shift",
      entityId: shift.id,
      after: shift
    });

    return { shift };
  }
}
