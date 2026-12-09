import { Module } from "@medusajs/framework/utils"
import AuditTrailModuleService from "./service"

export const AUDIT_TRAIL_MODULE = "auditTrail"

export default Module(AUDIT_TRAIL_MODULE, {
  service: AuditTrailModuleService,
})
