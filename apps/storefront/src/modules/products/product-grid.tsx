import type { HttpTypes } from "@medusajs/types"
import { ProductCard } from "./product-card"

/** 2-up on mobile, 3-up on tablet, 4-up from laptop. */
export function ProductGrid({ products, preloadFirst = 0 }: { products: HttpTypes.StoreProduct[]; preloadFirst?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-4 lg:grid-cols-4 lg:gap-x-6">
      {products.map((product, index) => (
        <li key={product.id}>
          <ProductCard product={product} preload={index < preloadFirst} />
        </li>
      ))}
    </ul>
  )
}
