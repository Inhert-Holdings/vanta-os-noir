import { Controller, Get, Headers, Query } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { requireOrgFromHeaders, requireUserFromHeaders } from "../common/org";

@Controller("users")
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Query("role") role?: string
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const users = await this.prisma.user.findMany({
      where: role ? { orgId: org.id, role: { name: role as any } } : { orgId: org.id },
      include: { role: true }
    });

    return {
      users: users.map((user) => ({
        id: user.id,
        name: user.name,
        role: user.role.name,
        orgId: user.orgId,
        isSuperAdmin: user.isSuperAdmin
      }))
    };
  }
}
