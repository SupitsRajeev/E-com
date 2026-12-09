/**
 * Staff roles and what each may do in the admin API.
 *
 * Model: every role may READ the admin API except the paths in
 * SUPER_ADMIN_ONLY. Writes (POST/PUT/PATCH/DELETE) are denied unless a role's
 * `write` list contains a prefix of the request path. Unknown roles and users
 * without a role get nothing but their own profile. This is deliberately
 * coarse: it is enforced on every admin request, is easy to audit, and the
 * admin dashboard shows a clear 403 when a staff member hits a limit.
 */

export const STAFF_ROLES = [
  "super_admin",
  "store_manager",
  "inventory_manager",
  "fulfillment_staff",
  "content_manager",
  "customer_support",
] as const

export type StaffRole = (typeof STAFF_ROLES)[number]

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  super_admin: "Super administrator",
  store_manager: "Store manager",
  inventory_manager: "Inventory manager",
  fulfillment_staff: "Order fulfilment staff",
  content_manager: "Content manager",
  customer_support: "Customer support",
}

export function isStaffRole(value: unknown): value is StaffRole {
  return typeof value === "string" && (STAFF_ROLES as readonly string[]).includes(value)
}

/** Paths only a super administrator can read or change. */
const SUPER_ADMIN_READ_WRITE = [
  "/admin/invites",
  "/admin/api-keys",
  "/admin/staff-roles",
  "/admin/audit-trail",
  "/admin/workflows-executions",
]

/**
 * Paths every role may read (the dashboard loads them on most pages) but only
 * a super administrator may change.
 */
const SUPER_ADMIN_WRITE = [
  "/admin/users",
  "/admin/stores",
  "/admin/regions",
  "/admin/tax-regions",
  "/admin/tax-rates",
  "/admin/tax-providers",
  "/admin/payment-providers",
  "/admin/currencies",
  "/admin/locales",
]

/** Paths any signed-in staff member (even without a role) may use. */
const ALWAYS_ALLOWED: { method: string; prefix: string }[] = [
  { method: "GET", prefix: "/admin/users/me" },
  { method: "GET", prefix: "/admin/staff-roles/me" },
  { method: "POST", prefix: "/admin/invites/accept" },
]

const PRODUCT_WRITE = [
  "/admin/products",
  "/admin/product-variants",
  "/admin/product-categories",
  "/admin/collections",
  "/admin/product-tags",
  "/admin/product-types",
  "/admin/product-options",
  "/admin/size-charts",
  "/admin/uploads",
]

const INVENTORY_WRITE = [
  "/admin/inventory-items",
  "/admin/reservations",
  "/admin/stock-locations",
]

const ORDER_WRITE = [
  "/admin/orders",
  "/admin/fulfillments",
  "/admin/returns",
  "/admin/exchanges",
  "/admin/claims",
  "/admin/order-edits",
  "/admin/draft-orders",
]

const ROLE_WRITE: Record<Exclude<StaffRole, "super_admin">, string[]> = {
  store_manager: [
    ...PRODUCT_WRITE,
    ...INVENTORY_WRITE,
    ...ORDER_WRITE,
    "/admin/payments",
    "/admin/refund-reasons",
    "/admin/return-reasons",
    "/admin/customers",
    "/admin/customer-groups",
    "/admin/promotions",
    "/admin/campaigns",
    "/admin/price-lists",
    "/admin/price-preferences",
    "/admin/shipping-options",
    "/admin/shipping-profiles",
    "/admin/fulfillment-sets",
    "/admin/sales-channels",
    "/admin/notifications",
  ],
  inventory_manager: [...PRODUCT_WRITE, ...INVENTORY_WRITE],
  fulfillment_staff: [...ORDER_WRITE, "/admin/reservations"],
  content_manager: [
    "/admin/product-categories",
    "/admin/collections",
    "/admin/uploads",
  ],
  customer_support: [
    "/admin/customers",
    "/admin/customer-groups",
    "/admin/returns",
    "/admin/exchanges",
    "/admin/notifications",
  ],
}

function matchesPrefix(path: string, prefix: string): boolean {
  return path === prefix || path.startsWith(`${prefix}/`)
}

export type AccessDecision = { allowed: true } | { allowed: false; reason: string }

/**
 * Decides whether `role` may call `method path`. `path` must be the request
 * path without the query string (e.g. "/admin/orders/order_123/cancel").
 */
export function decideAccess(
  role: StaffRole | null,
  method: string,
  path: string
): AccessDecision {
  const verb = method.toUpperCase()

  if (ALWAYS_ALLOWED.some((r) => r.method === verb && matchesPrefix(path, r.prefix))) {
    return { allowed: true }
  }
  if (!role) {
    return { allowed: false, reason: "No staff role is assigned to this account." }
  }
  if (role === "super_admin") {
    return { allowed: true }
  }
  if (SUPER_ADMIN_READ_WRITE.some((p) => matchesPrefix(path, p))) {
    return { allowed: false, reason: "Only a super administrator can access this." }
  }
  if (verb === "GET" || verb === "HEAD" || verb === "OPTIONS") {
    return { allowed: true }
  }
  if (SUPER_ADMIN_WRITE.some((p) => matchesPrefix(path, p))) {
    return { allowed: false, reason: "Only a super administrator can change this." }
  }
  if (ROLE_WRITE[role].some((p) => matchesPrefix(path, p))) {
    return { allowed: true }
  }
  return {
    allowed: false,
    reason: `The ${STAFF_ROLE_LABELS[role]} role cannot make this change.`,
  }
}
