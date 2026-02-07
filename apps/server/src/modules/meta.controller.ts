import { Body, Controller, Get, Headers, NotFoundException, Param, Patch, Post } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { requireOrgFromHeaders, requireUserFromHeaders } from "../common/org";
import { z } from "zod";

const createModelSchema = z.object({
  name: z.string().min(2),
  label: z.string().optional(),
  category: z.string().optional(),
  icon: z.string().optional()
});

const updateModelSchema = createModelSchema.partial().extend({
  isActive: z.boolean().optional()
});

const createFieldSchema = z.object({
  name: z.string().min(1),
  label: z.string().min(1),
  type: z.string().min(1),
  required: z.boolean().optional(),
  uniqueField: z.boolean().optional(),
  minValue: z.number().optional(),
  maxValue: z.number().optional(),
  regex: z.string().optional(),
  options: z.any().optional(),
  defaultValue: z.any().optional(),
  order: z.number().int().optional()
});

const recordSchema = z.object({
  data: z.record(z.any()),
  status: z.string().optional(),
  seq: z.string().optional()
});

function toSlug(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "") || name.toLowerCase();
}

function coerceValue(field: any, value: any) {
  if (value === undefined || value === null) return value;
  switch (field.type) {
    case "number":
    case "money": {
      const n = Number(value);
      if (Number.isNaN(n)) throw new Error(`Field ${field.name} expects number`);
      return n;
    }
    case "boolean":
      return Boolean(value);
    case "date":
    case "datetime": {
      const d = new Date(value);
      if (Number.isNaN(d.getTime())) throw new Error(`Field ${field.name} expects date`);
      return d.toISOString();
    }
    case "select": {
      const allowed = Array.isArray(field.options?.values) ? field.options.values : [];
      if (allowed.length && !allowed.includes(value)) {
        throw new Error(`Field ${field.name} must be one of ${allowed.join(", ")}`);
      }
      return value;
    }
    case "multi-select": {
      const arr = Array.isArray(value) ? value : [value];
      const allowed = Array.isArray(field.options?.values) ? field.options.values : [];
      if (allowed.length && arr.some((v) => !allowed.includes(v))) {
        throw new Error(`Field ${field.name} has invalid option`);
      }
      return arr;
    }
    default:
      return value;
  }
}

function parseJsonSafe<T>(value?: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

@Controller("meta")
export class MetaController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("models")
  async listModels(@Headers() headers: Record<string, string | string[] | undefined>) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const models = await this.prisma.metaModel.findMany({
      where: { orgId: org.id },
      include: { _count: { select: { fields: true, records: true } } },
      orderBy: { updatedAt: "desc" }
    });
    return { models };
  }

  @Post("models")
  async createModel(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Body() body: unknown
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    const user = await requireUserFromHeaders(this.prisma, headers, org.id);
    const payload = createModelSchema.parse(body);
    const slug = toSlug(payload.name);
    const model = await this.prisma.metaModel.create({
      data: {
        orgId: org.id,
        name: payload.name,
        slug,
        label: payload.label ?? payload.name,
        category: payload.category ?? "Custom",
        icon: payload.icon ?? "grid",
        createdById: user.id,
        updatedById: user.id
      }
    });
    return { model };
  }

  @Get("models/:id")
  async getModel(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("id") id: string
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const rawModel = await this.prisma.metaModel.findFirst({
      where: {
        orgId: org.id,
        OR: [{ id }, { slug: id }]
      },
      include: { fields: { orderBy: { order: "asc" } }, _count: { select: { records: true } } }
    });
    if (!rawModel) throw new NotFoundException("Model not found");
    const model = {
      ...rawModel,
      fields: rawModel.fields.map((f) => ({
        ...f,
        options: parseJsonSafe(f.options),
        defaultValue: parseJsonSafe(f.defaultValue)
      }))
    };
    return { model };
  }

  @Patch("models/:id")
  async updateModel(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("id") id: string,
    @Body() body: unknown
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    const user = await requireUserFromHeaders(this.prisma, headers, org.id);
    const payload = updateModelSchema.parse(body);
    const existing = await this.prisma.metaModel.findFirst({ where: { id, orgId: org.id } });
    if (!existing) throw new NotFoundException("Model not found");
    const slug = payload.name ? toSlug(payload.name) : existing.slug;
    const model = await this.prisma.metaModel.update({
      where: { id },
      data: {
        ...payload,
        slug,
        updatedById: user.id
      }
    });
    return { model };
  }

  @Post("models/:id/fields")
  async createField(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("id") id: string,
    @Body() body: unknown
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const payload = createFieldSchema.parse(body);
    const model = await this.prisma.metaModel.findFirst({ where: { id, orgId: org.id } });
    if (!model) throw new NotFoundException("Model not found");

    const field = await this.prisma.metaField.create({
      data: {
        orgId: org.id,
        modelId: model.id,
        ...payload,
        options: payload.options ? JSON.stringify(payload.options) : null,
        defaultValue: payload.defaultValue !== undefined ? JSON.stringify(payload.defaultValue) : null
      }
    });
    return { field };
  }

  @Patch("models/:id/fields/:fieldId")
  async updateField(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("id") id: string,
    @Param("fieldId") fieldId: string,
    @Body() body: unknown
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const payload = createFieldSchema.partial().parse(body);

    const field = await this.prisma.metaField.findFirst({
      where: { id: fieldId, modelId: id, orgId: org.id }
    });
    if (!field) throw new NotFoundException("Field not found");

    const updated = await this.prisma.metaField.update({
      where: { id: fieldId },
      data: {
        ...payload,
        options: payload.options ? JSON.stringify(payload.options) : undefined,
        defaultValue: payload.defaultValue !== undefined ? JSON.stringify(payload.defaultValue) : undefined
      }
    });
    return { field: updated };
  }

  @Get(":slug/records")
  async listRecords(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("slug") slug: string
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    await requireUserFromHeaders(this.prisma, headers, org.id);
    const rawModel = await this.prisma.metaModel.findFirst({
      where: { orgId: org.id, slug },
      include: { fields: { orderBy: { order: "asc" } } }
    });
    if (!rawModel) throw new NotFoundException("Model not found");
    const model = {
      ...rawModel,
      fields: rawModel.fields.map((f) => ({
        ...f,
        options: parseJsonSafe(f.options),
        defaultValue: parseJsonSafe(f.defaultValue)
      }))
    };

    const rawRecords = await this.prisma.metaRecord.findMany({
      where: { orgId: org.id, modelId: model.id },
      orderBy: { createdAt: "desc" },
      take: 50
    });

    const records = rawRecords.map((rec) => ({
      ...rec,
      data: parseJsonSafe<Record<string, any>>(rec.data)
    }));

    return { model, records, fields: model.fields };
  }

  @Post(":slug/records")
  async createRecord(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param("slug") slug: string,
    @Body() body: unknown
  ) {
    const org = await requireOrgFromHeaders(this.prisma, headers);
    const user = await requireUserFromHeaders(this.prisma, headers, org.id);
    const payload = recordSchema.parse(body);

    const model = await this.prisma.metaModel.findFirst({
      where: { orgId: org.id, slug },
      include: { fields: { orderBy: { order: "asc" } } }
    });
    if (!model) throw new NotFoundException("Model not found");

    const recordData: Record<string, any> = {};
    for (const field of model.fields) {
      const raw = payload.data[field.name];
      if (field.required && (raw === undefined || raw === null || raw === "")) {
        throw new Error(`Field ${field.name} is required`);
      }
      if (raw !== undefined) {
        recordData[field.name] = coerceValue(field, raw);
      }
    }

    const existingCount = await this.prisma.metaRecord.count({
      where: { orgId: org.id, modelId: model.id }
    });
    const seq = payload.seq ?? `${model.slug.toUpperCase()}-${String(existingCount + 1).padStart(3, "0")}`;

    const record = await this.prisma.metaRecord.create({
      data: {
        orgId: org.id,
        modelId: model.id,
        data: JSON.stringify(recordData),
        status: payload.status ?? "draft",
        seq,
        createdById: user.id,
        updatedById: user.id
      }
    });

    return { record: { ...record, data: recordData } };
  }
}
