import { model } from "@medusajs/framework/utils"
import { STAFF_ROLES } from "../policies"

/**
 * One role per admin user. A user without a row has no access to the admin
 * API beyond reading their own profile (see policies.ts).
 */
const StaffRoleAssignment = model.define("staff_role_assignment", {
  id: model.id({ prefix: "srole" }).primaryKey(),
  user_id: model.text().unique(),
  role: model.enum([...STAFF_ROLES]),
  assigned_by: model.text().nullable(),
})

export default StaffRoleAssignment
