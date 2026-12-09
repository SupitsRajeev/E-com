import { MedusaError, Modules } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { STAFF_ACCESS_MODULE } from "../../modules/staff-access"
import type StaffAccessModuleService from "../../modules/staff-access/service"
import type { StaffRole } from "../../modules/staff-access/policies"

export const ensureUserExistsStep = createStep(
  "ensure-user-exists",
  async (input: { user_id: string }, { container }) => {
    const userModule = container.resolve(Modules.USER)
    await userModule.retrieveUser(input.user_id)
    return new StepResponse(undefined)
  }
)

/**
 * Refuses a change that would leave the store with no super administrator:
 * nobody could then manage staff, keys or store settings.
 */
export const ensureSuperAdminRemainsStep = createStep(
  "ensure-super-admin-remains",
  async (input: { user_id: string; next_role: StaffRole | null }, { container }) => {
    if (input.next_role === "super_admin") {
      return new StepResponse(undefined)
    }
    const staffAccess = container.resolve<StaffAccessModuleService>(STAFF_ACCESS_MODULE)
    const superAdmins = await staffAccess.listStaffRoleAssignments({ role: "super_admin" })
    const others = superAdmins.filter((a) => a.user_id !== input.user_id)
    if (others.length === 0 && superAdmins.length > 0) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        "At least one super administrator must remain. Assign another super administrator first."
      )
    }
    return new StepResponse(undefined)
  }
)

type Previous = { user_id: string; role: StaffRole; assigned_by: string | null } | null

export const upsertStaffRoleStep = createStep(
  "upsert-staff-role",
  async (
    input: { user_id: string; role: StaffRole; assigned_by: string | null },
    { container }
  ) => {
    const staffAccess = container.resolve<StaffAccessModuleService>(STAFF_ACCESS_MODULE)
    const [existing] = await staffAccess.listStaffRoleAssignments({ user_id: input.user_id })
    const previous: Previous = existing
      ? {
          user_id: existing.user_id,
          role: existing.role as StaffRole,
          assigned_by: existing.assigned_by ?? null,
        }
      : null

    const assignment = existing
      ? await staffAccess.updateStaffRoleAssignments({
          id: existing.id,
          role: input.role,
          assigned_by: input.assigned_by,
        })
      : await staffAccess.createStaffRoleAssignments(input)

    return new StepResponse(assignment, { previous, user_id: input.user_id })
  },
  async (compensation, { container }) => {
    if (!compensation) {
      return
    }
    const staffAccess = container.resolve<StaffAccessModuleService>(STAFF_ACCESS_MODULE)
    const [current] = await staffAccess.listStaffRoleAssignments({
      user_id: compensation.user_id,
    })
    if (!compensation.previous) {
      if (current) {
        await staffAccess.deleteStaffRoleAssignments(current.id)
      }
      return
    }
    if (current) {
      await staffAccess.updateStaffRoleAssignments({ id: current.id, ...compensation.previous })
    }
  }
)

export const removeStaffRoleStep = createStep(
  "remove-staff-role",
  async (input: { user_id: string }, { container }) => {
    const staffAccess = container.resolve<StaffAccessModuleService>(STAFF_ACCESS_MODULE)
    const [existing] = await staffAccess.listStaffRoleAssignments({ user_id: input.user_id })
    if (!existing) {
      return new StepResponse(undefined, null)
    }
    await staffAccess.deleteStaffRoleAssignments(existing.id)
    return new StepResponse(undefined, {
      user_id: existing.user_id,
      role: existing.role as StaffRole,
      assigned_by: existing.assigned_by ?? null,
    })
  },
  async (removed, { container }) => {
    if (!removed) {
      return
    }
    const staffAccess = container.resolve<StaffAccessModuleService>(STAFF_ACCESS_MODULE)
    await staffAccess.createStaffRoleAssignments(removed)
  }
)
