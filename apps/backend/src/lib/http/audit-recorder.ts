import type {
  MedusaNextFunction,
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { AUDIT_TRAIL_MODULE } from "../../modules/audit-trail"
import type AuditTrailModuleService from "../../modules/audit-trail/service"
import { describeAdminRequest } from "../../modules/audit-trail/describe-request"
import type { StaffAccessState } from "./staff-access"

const WRITE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"])

/**
 * Records every admin write, and every denied admin request, once the
 * response has been sent. It never delays, alters or fails a request: storage
 * errors are logged and dropped. Bodies are never stored.
 */
export function auditRecorder(
  req: MedusaRequest,
  res: MedusaResponse,
  next: MedusaNextFunction
) {
  const method = req.method.toUpperCase()
  const path = (req.originalUrl || req.url).split("?")[0]

  res.on("finish", () => {
    const state = req as MedusaRequest & StaffAccessState
    const denied = Boolean(state.staffAccessDenied) || res.statusCode === 403
    if (!WRITE_METHODS.has(method) && !denied) {
      return
    }

    const auth = (req as MedusaRequest & { auth_context?: { actor_id?: string; actor_type?: string } })
      .auth_context
    const { action, resourceType, resourceId } = describeAdminRequest(method, path)
    const outcome = denied ? "denied" : res.statusCode < 400 ? "succeeded" : "failed"

    const auditTrail = req.scope.resolve<AuditTrailModuleService>(AUDIT_TRAIL_MODULE)
    auditTrail
      .createAuditEntries({
        actor_type: auth?.actor_type ?? "anonymous",
        actor_id: auth?.actor_id || null,
        staff_role: state.staffRole ?? null,
        method,
        path,
        action,
        resource_type: resourceType,
        resource_id: resourceId,
        status_code: res.statusCode,
        outcome,
        ip: req.ip ?? null,
        user_agent: req.get("user-agent")?.slice(0, 500) ?? null,
      })
      .catch((error: unknown) => {
        const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)
        logger.warn(`Audit entry not recorded for ${action}: ${String(error)}`)
      })
  })

  next()
}
