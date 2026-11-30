import z from "zod";
import { requestTypeEnum, requestStatusEnum } from "@/db/schema";

export const boardFiltersSchema = z.object({
  type: z.enum(requestTypeEnum.enumValues).optional(),
  status: z.enum(requestStatusEnum.enumValues).optional(),
});

export type BoardFilters = z.infer<typeof boardFiltersSchema>;
