import { Body, Controller, Get, Headers, NotFoundException, Param, Patch } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "./audit.service";
import { requireOrgFromHeaders, requireUserFromHeaders } from "../common/org";

@Controller("menu")
export class MenuController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  @Get()
  async list(@Headers() headers: Record<string, string | string[] | undefined>) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const categories = await this.prisma.category.findMany({
      where: { orgId: org.id },
      orderBy: { sortOrder: "asc" },
      include: {
        items: {
          where: { active: true, orgId: org.id },
          include: {
            modifierGroups: {
              where: { orgId: org.id },
              include: {
                group: {
                  include: { options: { where: { orgId: org.id } } }
                }
              }
            }
          }
        }
      }
    });

    return {
      categories: categories.map((category) => ({
        id: category.id,
        name: category.name,
        sortOrder: category.sortOrder,
        items: category.items.map((item) => ({
          id: item.id,
          name: item.name,
          description: item.description,
          priceCents: item.priceCents,
          active: item.active,
          categoryId: item.categoryId,
          modifierGroups: item.modifierGroups.map((link) => ({
            id: link.group.id,
            name: link.group.name,
            minSelect: link.group.minSelect,
            maxSelect: link.group.maxSelect,
            options: link.group.options.map((option) => ({
              id: option.id,
              name: option.name,
              priceCents: option.priceCents
            }))
          }))
        }))
      }))
    };
  }

  @Patch("items/:id")
  async updateItemPrice(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("id") id: string,
    @Body() body: { priceCents: number; actorId?: string }
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    const actor = await requireUserFromHeaders(this.prisma, headers, org.id);
    const before = await this.prisma.item.findFirst({ where: { id, orgId: org.id } });
    if (!before) throw new NotFoundException("Item not found");
    const item = await this.prisma.item.update({
      where: { id },
      data: { priceCents: body.priceCents }
    });

    await this.audit.log({
      orgId: org.id,
      actorId: actor.id,
      action: "item.price.update",
      entity: "Item",
      entityId: id,
      before,
      after: item
    });

    return { item };
  }
}
