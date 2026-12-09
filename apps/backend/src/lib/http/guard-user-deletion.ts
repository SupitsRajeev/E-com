import type {
  MedusaNextFunction,
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { guardUserDeletionWorkflow } from "../../workflows/staff-access/guard-user-deletion"

/** Refuses DELETE /admin/users/:id when it targets the last super administrator. */
export async function guardUserDeletion(
  req: MedusaRequest,
  _res: MedusaResponse,
  next: MedusaNextFunction
) {
  try {
    await guardUserDeletionWorkflow(req.scope).run({
      input: { user_id: req.params.id },
    })
    next()
  } catch (error) {
    next(error)
  }
}
