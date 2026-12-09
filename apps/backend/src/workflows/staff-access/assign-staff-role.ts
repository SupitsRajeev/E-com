import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import type { StaffRole } from "../../modules/staff-access/policies"
import {
  ensureSuperAdminRemainsStep,
  ensureUserExistsStep,
  upsertStaffRoleStep,
} from "./steps"

export type AssignStaffRoleInput = {
  user_id: string
  role: StaffRole
  assigned_by: string | null
}

export const assignStaffRoleWorkflow = createWorkflow(
  "assign-staff-role",
  (input: AssignStaffRoleInput) => {
    ensureUserExistsStep({ user_id: input.user_id })
    ensureSuperAdminRemainsStep({ user_id: input.user_id, next_role: input.role })
    const assignment = upsertStaffRoleStep(input)
    return new WorkflowResponse(assignment)
  }
)
