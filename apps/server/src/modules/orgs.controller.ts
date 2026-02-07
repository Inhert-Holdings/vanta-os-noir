import { Controller, Get, Headers } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import type { HeaderBag } from "../common/org";

function headerValue(headers: HeaderBag, key: string) {
  const value = headers[key] ?? headers[key.toLowerCase()];
  if (Array.isArray(value)) return value[0];
  return value;
}

@Controller("orgs")
export class OrgsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(@Headers() headers: HeaderBag) {
    const userId = headerValue(headers, "x-user-id");
    if (userId) {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (user && !user.isSuperAdmin) {
        const org = await this.prisma.organization.findUnique({
          where: { id: user.orgId },
          select: { id: true, name: true, slug: true }
        });
        return { orgs: org ? [org] : [] };
      }
    }

    const orgs = await this.prisma.organization.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true }
    });
    return { orgs };
  }
}
