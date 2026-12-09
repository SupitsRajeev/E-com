import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { AUDIT_TRAIL_MODULE } from "../../../modules/audit-trail"
import type AuditTrailModuleService from "../../../modules/audit-trail/service"
import type { ListAuditTrailQuery } from "../../validators"

/** Read-only audit log, newest first. Super administrators only (policies.ts). */
export async function GET(
  req: AuthenticatedMedusaRequest<unknown, ListAuditTrailQuery>,
  res: MedusaResponse
) {
  const { limit, offset, q, ...filters } = req.validatedQuery as ListAuditTrailQuery
  const auditTrail = req.scope.resolve<AuditTrailModuleService>(AUDIT_TRAIL_MODULE)

  const where: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined) {
      where[key] = value
    }
  }
  if (q) {
    where.q = q
  }

  const [entries, count] = await auditTrail.listAndCountAuditEntries(where, {
    take: limit,
    skip: offset,
    order: { created_at: "DESC" },
  })
  res.json({ entries, count, limit, offset })
}
