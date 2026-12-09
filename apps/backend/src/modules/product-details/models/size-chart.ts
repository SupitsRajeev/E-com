import { model } from "@medusajs/framework/utils"
import ProductDetails from "./product-details"

/**
 * A reusable size chart, shared by every product cut the same way.
 * `table` is { columns, rows }: `columns` names the measurements in display
 * order (["Chest", "Length"]); `rows` has one entry per size:
 * { size: "M", values: { Chest: 112, Length: 72 } }.
 */
const SizeChart = model.define("size_chart", {
  id: model.id({ prefix: "szc" }).primaryKey(),
  name: model.text().searchable(),
  unit: model.enum(["cm", "in"]).default("cm"),
  table: model.json(),
  notes: model.text().nullable(),
  product_details: model.hasMany(() => ProductDetails, {
    mappedBy: "size_chart",
  }),
})

export default SizeChart
