"use client"

import type { HttpTypes } from "@medusajs/types"
import { colourOption, variantValue } from "@/lib/util/product"
import { ProductGallery } from "./product-gallery"
import { useProductSelection } from "./product-selection"

type Image = { id: string; url: string }

/**
 * Shows the images linked to the chosen colour's variants (set per variant in
 * the Medusa admin). Falls back to all product images when none are linked.
 */
export function SelectedGallery({ product }: { product: HttpTypes.StoreProduct }) {
  const { selection } = useProductSelection()
  const colour = colourOption(product)
  const chosen = colour ? selection[colour.id] : undefined

  const all: Image[] = (product.images ?? []).map((image) => ({ id: image.id, url: image.url }))
  if (all.length === 0 && product.thumbnail) {
    all.push({ id: "thumbnail", url: product.thumbnail })
  }

  let images = all
  if (colour && chosen) {
    const seen = new Set<string>()
    const forColour = (product.variants ?? [])
      .filter((variant) => variantValue(variant, colour.id) === chosen)
      .flatMap((variant) => variant.images ?? [])
      .filter((image) => (seen.has(image.id) ? false : (seen.add(image.id), true)))
      .map((image) => ({ id: image.id, url: image.url }))
    if (forColour.length > 0) {
      // Keep the product's own image order.
      const order = new Map(all.map((image, index) => [image.id, index]))
      images = forColour.sort((a, b) => (order.get(a.id) ?? 99) - (order.get(b.id) ?? 99))
    }
  }

  return <ProductGallery key={chosen ?? "all"} images={images} title={chosen ? `${product.title} in ${chosen}` : product.title} />
}
