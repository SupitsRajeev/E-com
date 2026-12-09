/**
 * Gives an existing admin user the super administrator role. Needed once,
 * after creating the first user, because every other way to assign roles
 * requires a super administrator.
 *
 *   pnpm exec medusa user -e owner@example.com -p <password>
 *   pnpm exec medusa exec ./src/scripts/assign-super-admin.ts owner@example.com
 */
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { assignStaffRoleWorkflow } from "../workflows/staff-access/assign-staff-role"

export default async function assignSuperAdmin({ container, args }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const email = args?.[0]?.trim().toLowerCase()
  if (!email) {
    throw new MedusaError(
      MedusaError.Types.INVALID_ARGUMENT,
      "Pass the user's email: medusa exec ./src/scripts/assign-super-admin.ts owner@example.com"
    )
  }

  const userModule = container.resolve(Modules.USER)
  const [user] = await userModule.listUsers({ email })
  if (!user) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `No admin user with email ${email}. Create it first with: medusa user -e ${email} -p <password>`
    )
  }

  await assignStaffRoleWorkflow(container).run({
    input: { user_id: user.id, role: "super_admin", assigned_by: null },
  })
  logger.info(`${email} is now a super administrator.`)
}
