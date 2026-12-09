"use server"

import type { HttpTypes } from "@medusajs/types"
import { getProductsByHandles } from "./products"

/** Products for the "Recently viewed" row, in the order they were viewed. */
export async function getRecentlyViewed(handles: string[]): Promise<HttpTypes.StoreProduct[]> {
  const wanted = handles.filter((handle) => /^[a-z0-9-]{1,120}$/.test(handle)).slice(0, 8)
  const products = await getProductsByHandles(wanted)
  return wanted.map((handle) => products.find((product) => product.handle === handle)).filter((product): product is HttpTypes.StoreProduct => Boolean(product))
}
