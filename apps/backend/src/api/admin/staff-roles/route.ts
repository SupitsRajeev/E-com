import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"
import { STAFF_ACCESS_MODULE } from "../../../modules/staff-access"
import type StaffAccessModuleService from "../../../modules/staff-access/service"
import { STAFF_ROLE_LABELS, STAFF_ROLES } from "../../../modules/staff-access/policies"
import { assignStaffRoleWorkflow } from "../../../workflows/staff-access/assign-staff-role"
import type { AssignStaffRoleBody } from "../../validators"

/** Every admin user with their staff role (null when none is assigned). */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const userModule = req.scope.resolve(Modules.USER)
  const staffAccess = req.scope.resolve<StaffAccessModuleService>(STAFF_ACCESS_MODULE)

  const [users, assignments] = await Promise.all([
    userModule.listUsers({}, { select: ["id", "email", "first_name", "last_name"], take: 500 }),
    staffAccess.listStaffRoleAssignments({}, { take: 500 }),
  ])
  const roleByUser = new Map(assignments.map((a) => [a.user_id, a.role]))

  res.json({
    roles: STAFF_ROLES.map((value) => ({ value, label: STAFF_ROLE_LABELS[value] })),
    staff: users.map((user) => ({
      user_id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      role: roleByUser.get(user.id) ?? null,
    })),
  })
}

export async function POST(
  req: AuthenticatedMedusaRequest<AssignStaffRoleBody>,
  res: MedusaResponse
) {
  const { result } = await assignStaffRoleWorkflow(req.scope).run({
    input: {
      user_id: req.validatedBody.user_id,
      role: req.validatedBody.role,
      assigned_by: req.auth_context.actor_id || null,
    },
  })
  res.json({ assignment: result })
}
