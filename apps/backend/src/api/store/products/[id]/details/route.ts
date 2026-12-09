import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"

/** Garment details and size chart for a published product's page. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data: [product] } = await query.graph({
    entity: "product",
    fields: [
      "id",
      "product_details.fabric_composition",
      "product_details.fabric_weight_gsm",
      "product_details.care_instructions",
      "product_details.fit",
      "product_details.fit_notes",
      "product_details.model_measurements",
      "product_details.country_of_origin",
      "product_details.size_chart.name",
      "product_details.size_chart.unit",
      "product_details.size_chart.table",
      "product_details.size_chart.notes",
    ],
    filters: { id: req.params.id, status: "published" },
  })
  if (!product) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Product not found")
  }
  res.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=300")
  res.json({ product_details: (product as { product_details?: unknown }).product_details ?? null })
}
