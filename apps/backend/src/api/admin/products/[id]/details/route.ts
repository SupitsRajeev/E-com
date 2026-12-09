import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { upsertProductDetailsWorkflow } from "../../../../../workflows/product-details/upsert-product-details"
import type { UpsertProductDetailsBody } from "../../../../validators"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data: [product] } = await query.graph(
    {
      entity: "product",
      fields: ["id", "product_details.*", "product_details.size_chart.*"],
      filters: { id: req.params.id },
    },
    { throwIfKeyNotFound: true }
  )
  res.json({ product_details: (product as { product_details?: unknown }).product_details ?? null })
}

export async function POST(
  req: AuthenticatedMedusaRequest<UpsertProductDetailsBody>,
  res: MedusaResponse
) {
  const { result } = await upsertProductDetailsWorkflow(req.scope).run({
    input: { product_id: req.params.id, details: req.validatedBody },
  })
  res.json({ product_details: result })
}
