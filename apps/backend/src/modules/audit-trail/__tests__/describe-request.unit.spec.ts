import { describeAdminRequest } from "../describe-request"

describe("describeAdminRequest", () => {
  it("replaces Medusa IDs with :id and extracts the resource", () => {
    expect(
      describeAdminRequest("post", "/admin/orders/order_01JABCDEFGHJKMNPQRSTVWXYZ1/cancel")
    ).toEqual({
      action: "POST /admin/orders/:id/cancel",
      resourceType: "orders",
      resourceId: "order_01JABCDEFGHJKMNPQRSTVWXYZ1",
    })
  })

  it("keeps the first ID as the resource ID", () => {
    const result = describeAdminRequest(
      "DELETE",
      "/admin/products/prod_01JABCDEFGHJKMNPQRSTVWXYZ1/variants/variant_01JABCDEFGHJKMNPQRSTVWXYZ2"
    )
    expect(result.action).toBe("DELETE /admin/products/:id/variants/:id")
    expect(result.resourceId).toBe("prod_01JABCDEFGHJKMNPQRSTVWXYZ1")
  })

  it("leaves plain words alone", () => {
    expect(describeAdminRequest("POST", "/admin/staff-roles")).toEqual({
      action: "POST /admin/staff-roles",
      resourceType: "staff-roles",
      resourceId: null,
    })
  })
})
