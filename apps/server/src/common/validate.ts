import { BadRequestException } from "@nestjs/common";
import type { ZodTypeAny } from "zod";

export function parseBody<T extends ZodTypeAny>(schema: T, data: unknown): T["_output"] {
  try {
    return schema.parse(data);
  } catch (error) {
    throw new BadRequestException("Invalid request payload");
  }
}
