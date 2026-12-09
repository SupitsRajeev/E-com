import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { STAFF_ACCESS_MODULE } from "../../../../modules/staff-access"
import type StaffAccessModuleService from "../../../../modules/staff-access/service"
import { STAFF_ROLE_LABELS } from "../../../../modules/staff-access/policies"

/** The signed-in user's own role, so the dashboard can explain what they can do. */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const staffAccess = req.scope.resolve<StaffAccessModuleService>(STAFF_ACCESS_MODULE)
  const role = req.auth_context.actor_id
    ? await staffAccess.getRoleForUser(req.auth_context.actor_id)
    : null
  res.json({ role, label: role ? STAFF_ROLE_LABELS[role] : null })
}
