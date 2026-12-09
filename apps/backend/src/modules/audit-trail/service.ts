import { MedusaService } from "@medusajs/framework/utils"
import AuditEntry from "./models/audit-entry"

/**
 * Generated CRUD over audit entries. Application code only calls
 * `createAuditEntries` (from the audit middleware) and the list methods (from
 * the read-only admin route); nothing exposes update or delete over HTTP.
 */
class AuditTrailModuleService extends MedusaService({ AuditEntry }) {}

export default AuditTrailModuleService
