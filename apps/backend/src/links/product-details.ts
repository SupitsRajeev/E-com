import { defineLink } from "@medusajs/framework/utils"
import ProductModule from "@medusajs/medusa/product"
import ProductDetailsModule from "../modules/product-details"

// One product has one set of garment details. Deleting the product removes
// its details; size charts are shared and stay.
export default defineLink(
  ProductModule.linkable.product,
  {
    linkable: ProductDetailsModule.linkable.productDetails,
    deleteCascade: true,
  }
)
