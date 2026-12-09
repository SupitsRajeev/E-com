import { MedusaService } from "@medusajs/framework/utils"
import StaffRoleAssignment from "./models/staff-role-assignment"
import { isStaffRole, type StaffRole } from "./policies"

class StaffAccessModuleService extends MedusaService({ StaffRoleAssignment }) {
  /** The user's role, or null when none is assigned. */
  async getRoleForUser(userId: string): Promise<StaffRole | null> {
    const [assignment] = await this.listStaffRoleAssignments(
      { user_id: userId },
      { take: 1 }
    )
    return assignment && isStaffRole(assignment.role) ? assignment.role : null
  }
}

export default StaffAccessModuleService
