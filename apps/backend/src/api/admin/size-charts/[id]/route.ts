import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { PRODUCT_DETAILS_MODULE } from "../../../../modules/product-details"
import type ProductDetailsModuleService from "../../../../modules/product-details/service"
import {
  deleteSizeChartWorkflow,
  updateSizeChartWorkflow,
} from "../../../../workflows/product-details/size-charts"
import type { UpdateSizeChartBody } from "../../../validators"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve<ProductDetailsModuleService>(PRODUCT_DETAILS_MODULE)
  const size_chart = await service.retrieveSizeChart(req.params.id)
  res.json({ size_chart })
}

export async function POST(
  req: AuthenticatedMedusaRequest<UpdateSizeChartBody>,
  res: MedusaResponse
) {
  const { result } = await updateSizeChartWorkflow(req.scope).run({
    input: { id: req.params.id, ...req.validatedBody },
  })
  res.json({ size_chart: result })
}

export async function DELETE(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  await deleteSizeChartWorkflow(req.scope).run({ input: { id: req.params.id } })
  res.json({ id: req.params.id, object: "size_chart", deleted: true })
}
