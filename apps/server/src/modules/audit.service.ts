import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(params: {
    orgId: string;
    actorId: string;
    action: string;
    entity: string;
    entityId: string;
    before?: any;
    after?: any;
  }) {
    const { orgId, actorId, action, entity, entityId, before, after } = params;
    return this.prisma.auditLog.create({
      data: {
        orgId,
        actorId,
        action,
        entity,
        entityId,
        beforeJson: before ? JSON.stringify(before) : null,
        afterJson: after ? JSON.stringify(after) : null
      }
    });
  }
}
