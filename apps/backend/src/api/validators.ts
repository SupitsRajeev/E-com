import { z } from "@medusajs/framework/zod"
import { STAFF_ROLES } from "../modules/staff-access/policies"

export const AssignStaffRoleSchema = z.object({
  user_id: z.string().min(1),
  role: z.enum(STAFF_ROLES),
})
export type AssignStaffRoleBody = z.infer<typeof AssignStaffRoleSchema>

export const ListAuditTrailSchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
  actor_id: z.string().optional(),
  resource_type: z.string().optional(),
  resource_id: z.string().optional(),
  outcome: z.enum(["succeeded", "failed", "denied"]).optional(),
  q: z.string().max(200).optional(),
})
export type ListAuditTrailQuery = z.infer<typeof ListAuditTrailSchema>

const SizeChartRowSchema = z.object({
  size: z.string().min(1).max(20),
  values: z.record(z.string(), z.union([z.number(), z.string().max(40)])),
})

export const CreateSizeChartSchema = z.object({
  name: z.string().min(1).max(120),
  unit: z.enum(["cm", "in"]).default("cm"),
  columns: z.array(z.string().min(1).max(40)).min(1).max(12),
  rows: z.array(SizeChartRowSchema).min(1).max(30),
  notes: z.string().max(1000).nullish(),
})
export type CreateSizeChartBody = z.infer<typeof CreateSizeChartSchema>

export const UpdateSizeChartSchema = CreateSizeChartSchema.partial()
export type UpdateSizeChartBody = z.infer<typeof UpdateSizeChartSchema>

export const UpsertProductDetailsSchema = z.object({
  fabric_composition: z.string().max(500).nullish(),
  fabric_weight_gsm: z.number().int().min(1).max(2000).nullish(),
  care_instructions: z.string().max(2000).nullish(),
  fit: z.enum(["slim", "regular", "relaxed", "oversized"]).nullish(),
  fit_notes: z.string().max(1000).nullish(),
  model_measurements: z.string().max(500).nullish(),
  country_of_origin: z.string().max(80).nullish(),
  size_chart_id: z.string().nullish(),
})
export type UpsertProductDetailsBody = z.infer<typeof UpsertProductDetailsSchema>
