import { BadRequestException, Body, Controller, Post, UnauthorizedException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AdminLoginSchema, LoginRequestSchema } from "@vanta/shared";
import { parseBody } from "../common/validate";
import { resolveOrg } from "../common/org";
import * as bcrypt from "bcryptjs";

@Controller("auth")
export class AuthController {
  constructor(private readonly prisma: PrismaService) {}

  @Post("pin")
  async loginWithPin(@Body() body: { pin: string; orgId?: string; orgSlug?: string }) {
    const payload = parseBody(LoginRequestSchema, body);
    const org = await resolveOrg(this.prisma, {
      orgId: payload.orgId,
      orgSlug: payload.orgSlug
    });
    const user = await this.prisma.user.findFirst({
      where: { pin: payload.pin, orgId: org.id },
      include: { role: true }
    });

    if (!user) {
      throw new UnauthorizedException("Invalid PIN");
    }

    return {
      user: {
        id: user.id,
        name: user.name,
        role: user.role.name,
        orgId: org.id,
        orgSlug: org.slug,
        isSuperAdmin: user.isSuperAdmin
      },
      org: { id: org.id, name: org.name, slug: org.slug }
    };
  }

  @Post("login")
  async login(@Body() body: { email: string; password: string; orgId?: string; orgSlug?: string }) {
    const payload = parseBody(AdminLoginSchema, body);
    const user = await this.prisma.user.findUnique({
      where: { email: payload.email },
      include: { role: true, org: true }
    });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const ok = await bcrypt.compare(payload.password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException("Invalid credentials");
    }

    let org = null;
    if (payload.orgId || payload.orgSlug) {
      org = await resolveOrg(this.prisma, {
        orgId: payload.orgId,
        orgSlug: payload.orgSlug
      });
    }

    if (!user.isSuperAdmin) {
      if (org && org.id !== user.orgId) {
        throw new BadRequestException("Organization mismatch");
      }
      return {
        user: {
          id: user.id,
          name: user.name,
          role: user.role.name,
          orgId: user.orgId,
          orgSlug: user.org.slug,
          isSuperAdmin: false
        },
        org: { id: user.orgId, name: user.org.name, slug: user.org.slug }
      };
    }

    const orgs = await this.prisma.organization.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true }
    });

    if (!org) {
      return {
        user: {
          id: user.id,
          name: user.name,
          role: user.role.name,
          orgId: user.orgId,
          orgSlug: user.org.slug,
          isSuperAdmin: true
        },
        orgs
      };
    }

    return {
      user: {
        id: user.id,
        name: user.name,
        role: user.role.name,
        orgId: org.id,
        orgSlug: org.slug,
        isSuperAdmin: true
      },
      org: { id: org.id, name: org.name, slug: org.slug },
      orgs
    };
  }
}
