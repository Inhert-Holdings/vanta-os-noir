import { Controller, Get, Headers } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { requireOrgFromHeaders, requireUserFromHeaders } from "../common/org";

@Controller("audit")
export class AuditController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(@Headers() headers: Record<string, string | string[] | undefined>) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const logs = await this.prisma.auditLog.findMany({
      where: { orgId: org.id },
      orderBy: { createdAt: "desc" },
      take: 100
    });
    return { logs };
  }
}
