import {
  authenticate,
  type MedusaNextFunction,
  type MedusaRequest,
  type MedusaResponse,
} from "@medusajs/framework/http"
import { STAFF_ACCESS_MODULE } from "../../modules/staff-access"
import type StaffAccessModuleService from "../../modules/staff-access/service"
import { decideAccess, type StaffRole } from "../../modules/staff-access/policies"

/** Request fields the staff-access guard sets for the audit recorder. */
export type StaffAccessState = {
  staffRole?: StaffRole | null
  staffAccessDenied?: string
}

// allowUnregistered lets the invite-acceptance request (an auth identity that
// has no user yet) through to the guard, which only permits that one route.
const authenticateStaff = authenticate("user", ["session", "bearer", "api-key"], {
  allowUnregistered: true,
})

function requestPath(req: MedusaRequest): string {
  return (req.originalUrl || req.url).split("?")[0]
}

async function enforceRole(
  req: MedusaRequest,
  res: MedusaResponse,
  next: MedusaNextFunction
) {
  const state = req as MedusaRequest & StaffAccessState
  const authContext = (req as MedusaRequest & { auth_context?: { actor_id?: string; actor_type?: string } })
    .auth_context

  // Secret API keys can only be created by a super administrator (the
  // /admin/api-keys routes are super-admin only), so they act with full rights.
  if (authContext?.actor_type === "api-key") {
    state.staffRole = "super_admin"
    return next()
  }

  let role: StaffRole | null = null
  if (authContext?.actor_id) {
    const staffAccess = req.scope.resolve<StaffAccessModuleService>(STAFF_ACCESS_MODULE)
    role = await staffAccess.getRoleForUser(authContext.actor_id)
  }
  state.staffRole = role

  const decision = decideAccess(role, req.method, requestPath(req))
  if (!decision.allowed) {
    state.staffAccessDenied = decision.reason
    res.status(403).json({ type: "not_allowed", message: decision.reason })
    return
  }
  return next()
}

/**
 * Authenticates the admin user and enforces their staff role on every
 * /admin request, including Medusa's built-in routes.
 */
export function staffAccessGuard(
  req: MedusaRequest,
  res: MedusaResponse,
  next: MedusaNextFunction
) {
  authenticateStaff(req, res, (err?: unknown) => {
    if (err) {
      return next(err)
    }
    enforceRole(req, res, next).catch(next)
  })
}
