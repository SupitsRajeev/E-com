import "server-only"
import type { HttpTypes } from "@medusajs/types"
import { sdk } from "../config"

type Category = HttpTypes.StoreProductCategory

export async function listCategories(): Promise<Category[]> {
  const { product_categories } = await sdk.client.fetch<HttpTypes.StoreProductCategoryListResponse>(
    "/store/product-categories",
    {
      query: { fields: "id,name,handle,description,rank,parent_category_id", limit: 100 },
      next: { tags: ["categories"], revalidate: 300 },
      cache: "force-cache",
    }
  )
  return [...product_categories]
    .filter((category) => !category.parent_category_id)
    .sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0))
}

export async function getCategoryByHandle(handle: string): Promise<Category | undefined> {
  const categories = await listCategories()
  return categories.find((category) => category.handle === handle)
}
