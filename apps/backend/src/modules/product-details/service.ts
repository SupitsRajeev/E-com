import { MedusaService } from "@medusajs/framework/utils"
import ProductDetails from "./models/product-details"
import SizeChart from "./models/size-chart"

class ProductDetailsModuleService extends MedusaService({
  ProductDetails,
  SizeChart,
}) {}

export default ProductDetailsModuleService
