import { BadRequestException, UnauthorizedException } from "@nestjs/common";
import type { PrismaService } from "../prisma/prisma.service";

export type HeaderBag = Record<string, string | string[] | undefined>;

function headerValue(headers: HeaderBag, key: string) {
  const value = headers[key] ?? headers[key.toLowerCase()];
  if (Array.isArray(value)) return value[0];
  return value;
}

export async function resolveOrg(
  prisma: PrismaService,
  lookup: { orgId?: string | null; orgSlug?: string | null }
) {
  if (lookup.orgId) {
    const org = await prisma.organization.findUnique({
      where: { id: lookup.orgId }
    });
    if (!org) throw new BadRequestException("Organization not found");
    return org;
  }
  if (lookup.orgSlug) {
    const org = await prisma.organization.findUnique({
      where: { slug: lookup.orgSlug }
    });
    if (!org) throw new BadRequestException("Organization not found");
    return org;
  }
  throw new BadRequestException("Missing organization context");
}

export async function requireOrgFromHeaders(prisma: PrismaService, headers: HeaderBag) {
  const orgId = headerValue(headers, "x-org-id");
  const orgSlug = headerValue(headers, "x-org-slug");
  return resolveOrg(prisma, { orgId, orgSlug });
}

export async function requireUserFromHeaders(
  prisma: PrismaService,
  headers: HeaderBag,
  orgId: string
) {
  const userId = headerValue(headers, "x-user-id");
  if (!userId) throw new UnauthorizedException("Missing user context");

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { role: true }
  });

  if (!user) throw new UnauthorizedException("Invalid user");
  if (!user.isSuperAdmin && user.orgId !== orgId) {
    throw new UnauthorizedException("User not in organization");
  }

  return user;
}
