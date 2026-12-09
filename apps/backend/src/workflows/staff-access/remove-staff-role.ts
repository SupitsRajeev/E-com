import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { ensureSuperAdminRemainsStep, removeStaffRoleStep } from "./steps"

export const removeStaffRoleWorkflow = createWorkflow(
  "remove-staff-role",
  (input: { user_id: string }) => {
    ensureSuperAdminRemainsStep({ user_id: input.user_id, next_role: null })
    removeStaffRoleStep({ user_id: input.user_id })
    return new WorkflowResponse(undefined)
  }
)
