import {
  configureStoreSearch,
  defineMiddlewares,
  validateAndTransformBody,
  validateAndTransformQuery,
} from "@medusajs/framework/http"
import { auditRecorder } from "../lib/http/audit-recorder"
import { guardUserDeletion } from "../lib/http/guard-user-deletion"
import { staffAccessGuard } from "../lib/http/staff-access"
import {
  AssignStaffRoleSchema,
  CreateSizeChartSchema,
  ListAuditTrailSchema,
  UpdateSizeChartSchema,
  UpsertProductDetailsSchema,
} from "./validators"

export default defineMiddlewares({
  routes: [
    // Every admin request: record writes/denials, then enforce the staff role.
    // The recorder runs first so requests the guard refuses are logged too.
    {
      matcher: "/admin/{*splat}",
      middlewares: [auditRecorder, staffAccessGuard],
    },
    {
      method: ["DELETE"],
      matcher: "/admin/users/:id",
      middlewares: [guardUserDeletion],
    },
    {
      method: ["POST"],
      matcher: "/admin/staff-roles",
      middlewares: [validateAndTransformBody(AssignStaffRoleSchema)],
    },
    {
      method: ["GET"],
      matcher: "/admin/audit-trail",
      middlewares: [validateAndTransformQuery(ListAuditTrailSchema, {})],
    },
    {
      method: ["POST"],
      matcher: "/admin/size-charts",
      middlewares: [validateAndTransformBody(CreateSizeChartSchema)],
    },
    {
      method: ["POST"],
      matcher: "/admin/size-charts/:id",
      middlewares: [validateAndTransformBody(UpdateSizeChartSchema)],
    },
    {
      method: ["POST"],
      matcher: "/admin/products/:id/details",
      middlewares: [validateAndTransformBody(UpsertProductDetailsSchema)],
    },
    // The product index declares filterable `status` and `sales_channel_ids`, so
    // the route narrows it to published products in the key's sales channels.
    {
      method: ["POST"],
      matcher: "/store/search",
      middlewares: [
        configureStoreSearch({
          allowed_indexes: {
            product: true,
          },
        }),
      ],
    },
  ],
})
