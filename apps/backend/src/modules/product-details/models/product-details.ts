import { model } from "@medusajs/framework/utils"
import SizeChart from "./size-chart"

/**
 * Garment information shown on the product page. Linked one-to-one to a
 * Medusa product (src/links/product-details.ts).
 */
const ProductDetails = model.define("product_details", {
  id: model.id({ prefix: "pdet" }).primaryKey(),
  fabric_composition: model.text().nullable(),
  fabric_weight_gsm: model.number().nullable(),
  care_instructions: model.text().nullable(),
  fit: model.enum(["slim", "regular", "relaxed", "oversized"]).nullable(),
  fit_notes: model.text().nullable(),
  model_measurements: model.text().nullable(),
  country_of_origin: model.text().nullable(),
  size_chart: model
    .belongsTo(() => SizeChart, { mappedBy: "product_details" })
    .nullable(),
})

export default ProductDetails
