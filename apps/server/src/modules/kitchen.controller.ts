import { Controller, Get, Headers } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { getKitchenPayload } from "../common/payloads";
import { requireOrgFromHeaders, requireUserFromHeaders } from "../common/org";

@Controller("kitchen")
export class KitchenController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(@Headers() headers: Record<string, string | string[] | undefined>) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const lanes = await getKitchenPayload(this.prisma, org.id);
    return { lanes };
  }
}
