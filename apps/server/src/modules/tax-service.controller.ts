import { Controller, Get, Headers } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { requireOrgFromHeaders, requireUserFromHeaders } from "../common/org";

@Controller("tax-service")
export class TaxServiceController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(@Headers() headers: Record<string, string | string[] | undefined>) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const taxRules = await this.prisma.taxRule.findMany({ where: { orgId: org.id } });
    const serviceRules = await this.prisma.serviceChargeRule.findMany({ where: { orgId: org.id } });
    return { taxRules, serviceRules };
  }
}
