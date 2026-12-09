import { decideAccess, STAFF_ROLES } from "../policies"

describe("decideAccess", () => {
  it("lets a user without a role read only their own profile", () => {
    expect(decideAccess(null, "GET", "/admin/users/me").allowed).toBe(true)
    expect(decideAccess(null, "GET", "/admin/staff-roles/me").allowed).toBe(true)
    expect(decideAccess(null, "GET", "/admin/orders").allowed).toBe(false)
    expect(decideAccess(null, "POST", "/admin/products").allowed).toBe(false)
  })

  it("lets anyone accept an invite", () => {
    expect(decideAccess(null, "POST", "/admin/invites/accept").allowed).toBe(true)
  })

  it("gives a super administrator everything", () => {
    for (const [method, path] of [
      ["POST", "/admin/api-keys"],
      ["DELETE", "/admin/users/user_1"],
      ["POST", "/admin/staff-roles"],
      ["GET", "/admin/audit-trail"],
      ["POST", "/admin/payments/pay_1/refund"],
    ]) {
      expect(decideAccess("super_admin", method, path).allowed).toBe(true)
    }
  })

  it("keeps staff management, keys and the audit trail super-admin only, even for reads", () => {
    for (const role of STAFF_ROLES.filter((r) => r !== "super_admin")) {
      expect(decideAccess(role, "GET", "/admin/staff-roles").allowed).toBe(false)
      expect(decideAccess(role, "GET", "/admin/api-keys").allowed).toBe(false)
      expect(decideAccess(role, "GET", "/admin/audit-trail").allowed).toBe(false)
      expect(decideAccess(role, "POST", "/admin/invites").allowed).toBe(false)
    }
  })

  it("lets every role read store settings the dashboard loads, but not change them", () => {
    for (const role of STAFF_ROLES.filter((r) => r !== "super_admin")) {
      expect(decideAccess(role, "GET", "/admin/stores").allowed).toBe(true)
      expect(decideAccess(role, "GET", "/admin/users").allowed).toBe(true)
      expect(decideAccess(role, "POST", "/admin/stores/store_1").allowed).toBe(false)
      expect(decideAccess(role, "DELETE", "/admin/users/user_1").allowed).toBe(false)
    }
  })

  it("limits writes to each role's own area", () => {
    expect(decideAccess("inventory_manager", "POST", "/admin/products/prod_1").allowed).toBe(true)
    expect(decideAccess("inventory_manager", "POST", "/admin/inventory-items/i_1/location-levels").allowed).toBe(true)
    expect(decideAccess("inventory_manager", "POST", "/admin/orders/o_1/cancel").allowed).toBe(false)

    expect(decideAccess("fulfillment_staff", "POST", "/admin/orders/o_1/fulfillments").allowed).toBe(true)
    expect(decideAccess("fulfillment_staff", "POST", "/admin/products").allowed).toBe(false)
    expect(decideAccess("fulfillment_staff", "POST", "/admin/payments/pay_1/refund").allowed).toBe(false)

    expect(decideAccess("customer_support", "POST", "/admin/customers/cus_1").allowed).toBe(true)
    expect(decideAccess("customer_support", "POST", "/admin/promotions").allowed).toBe(false)

    expect(decideAccess("content_manager", "POST", "/admin/collections").allowed).toBe(true)
    expect(decideAccess("content_manager", "POST", "/admin/products").allowed).toBe(false)

    expect(decideAccess("store_manager", "POST", "/admin/payments/pay_1/refund").allowed).toBe(true)
    expect(decideAccess("store_manager", "POST", "/admin/promotions").allowed).toBe(true)
  })

  it("matches whole path segments, not string prefixes", () => {
    // "/admin/products-export" must not be treated as "/admin/products".
    expect(decideAccess("content_manager", "POST", "/admin/collections-evil").allowed).toBe(false)
    expect(decideAccess("customer_support", "GET", "/admin/staff-roles-x").allowed).toBe(true)
  })
})
