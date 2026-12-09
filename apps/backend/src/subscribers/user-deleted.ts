import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { UserWorkflowEvents } from "@medusajs/framework/utils"
import { clearDeletedUserRoleWorkflow } from "../workflows/staff-access/clear-deleted-user-role"

/** Drops a deleted admin user's staff role so it cannot linger or be counted. */
export default async function userDeletedHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  await clearDeletedUserRoleWorkflow(container).run({
    input: { user_id: data.id },
  })
}

export const config: SubscriberConfig = {
  event: UserWorkflowEvents.DELETED,
}
