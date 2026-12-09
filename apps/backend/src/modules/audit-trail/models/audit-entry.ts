import { model } from "@medusajs/framework/utils"

/**
 * One row per admin write request (and per denied request). Rows are written
 * by the audit middleware and only ever read back; no API updates or deletes
 * them. Request and response bodies are never stored: they can hold personal
 * data and secrets.
 */
const AuditEntry = model
  .define("audit_entry", {
    id: model.id({ prefix: "audit" }).primaryKey(),
    actor_type: model.text(),
    actor_id: model.text().nullable(),
    staff_role: model.text().nullable(),
    method: model.text(),
    path: model.text(),
    action: model.text().searchable(),
    resource_type: model.text().nullable(),
    resource_id: model.text().nullable(),
    status_code: model.number(),
    outcome: model.enum(["succeeded", "failed", "denied"]),
    ip: model.text().nullable(),
    user_agent: model.text().nullable(),
  })
  .indexes([
    { on: ["actor_id"] },
    { on: ["resource_type", "resource_id"] },
    { on: ["outcome"] },
  ])

export default AuditEntry
