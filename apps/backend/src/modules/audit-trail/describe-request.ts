/**
 * Turns an admin request path into a stable action name and resource, e.g.
 *   POST /admin/orders/order_01J.../cancel
 *   -> action "POST /admin/orders/:id/cancel", resource "orders", "order_01J..."
 * Medusa IDs look like `<prefix>_<ULID>`; any segment of that shape is treated
 * as an ID so actions group cleanly in the audit list.
 */
const ID_SEGMENT = /^[a-z][a-z0-9]*_[0-9A-Z]{20,}$/i

export type RequestDescription = {
  action: string
  resourceType: string | null
  resourceId: string | null
}

export function describeAdminRequest(method: string, path: string): RequestDescription {
  const segments = path.split("/").filter(Boolean)
  let resourceId: string | null = null
  const normalized = segments.map((segment) => {
    if (ID_SEGMENT.test(segment)) {
      resourceId ??= segment
      return ":id"
    }
    return segment
  })
  // segments[0] is "admin"; the next one names the resource.
  const resourceType = segments[0] === "admin" && segments[1] ? segments[1] : null

  return {
    action: `${method.toUpperCase()} /${normalized.join("/")}`,
    resourceType,
    resourceId,
  }
}
