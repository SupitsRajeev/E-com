import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { PRODUCT_DETAILS_MODULE } from "../../../modules/product-details"
import type ProductDetailsModuleService from "../../../modules/product-details/service"
import { createSizeChartWorkflow } from "../../../workflows/product-details/size-charts"
import type { CreateSizeChartBody } from "../../validators"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve<ProductDetailsModuleService>(PRODUCT_DETAILS_MODULE)
  const [size_charts, count] = await service.listAndCountSizeCharts(
    {},
    { order: { name: "ASC" }, take: 200 }
  )
  res.json({ size_charts, count })
}

export async function POST(
  req: AuthenticatedMedusaRequest<CreateSizeChartBody>,
  res: MedusaResponse
) {
  const { result } = await createSizeChartWorkflow(req.scope).run({
    input: req.validatedBody,
  })
  res.status(201).json({ size_chart: result })
}
