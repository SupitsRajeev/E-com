import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { removeStaffRoleStep } from "./steps"

/**
 * Removes the role of a user who no longer exists. Unlike removeStaffRole it
 * skips the last-super-administrator check: the user is already gone, and a
 * leftover super_admin row would make that check count a deleted account.
 */
export const clearDeletedUserRoleWorkflow = createWorkflow(
  "clear-deleted-user-role",
  (input: { user_id: string }) => {
    removeStaffRoleStep({ user_id: input.user_id })
    return new WorkflowResponse(undefined)
  }
)
