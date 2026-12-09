import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { ensureSuperAdminRemainsStep } from "./steps"

/**
 * Runs before an admin user is deleted. Deleting the last super administrator
 * would leave nobody able to manage staff, keys or store settings, and Medusa's
 * own delete-user flow has no hook to stop it, so the route checks here first.
 */
export const guardUserDeletionWorkflow = createWorkflow(
  "guard-user-deletion",
  (input: { user_id: string }) => {
    ensureSuperAdminRemainsStep({ user_id: input.user_id, next_role: null })
    return new WorkflowResponse(undefined)
  }
)
