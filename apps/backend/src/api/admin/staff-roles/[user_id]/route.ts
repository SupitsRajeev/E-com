import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { removeStaffRoleWorkflow } from "../../../../workflows/staff-access/remove-staff-role"

/** Removes a user's role; they keep their login but lose admin access. */
export async function DELETE(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  await removeStaffRoleWorkflow(req.scope).run({
    input: { user_id: req.params.user_id },
  })
  res.json({ user_id: req.params.user_id, deleted: true })
}
