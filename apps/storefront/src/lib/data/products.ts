import "server-only"
import type { HttpTypes } from "@medusajs/types"
import { sdk } from "../config"
import { getRegion } from "./regions"

type Product = HttpTypes.StoreProduct

const CATALOGUE_REVALIDATE = 60

/** Fields a card or product page needs; prices and stock need the region and key. */
const PRODUCT_FIELDS = [
  "id",
  "title",
  "handle",
  "subtitle",
  "description",
  "thumbnail",
  "created_at",
  "metadata",
  "*images",
  "*options",
  "*options.values",
  "*variants",
  "*variants.options",
  "*variants.calculated_price",
  "*variants.images",
  "+variants.inventory_quantity",
  "*categories",
  "*collection",
].join(",")

/**
 * The launch catalogue is small (tens of products), so listing pages load the
 * whole published set once (cached) and filter and sort it on the server.
 * When the catalogue outgrows this, switch to Medusa's Index module for
 * filtered queries.
 */
const MAX_CATALOGUE = 500

type ListQuery = {
  category_id?: string[]
  collection_id?: string[]
  q?: string
  handle?: string
  id?: string[]
}

async function fetchProducts(query: ListQuery, limit: number, tags: string[]) {
  const region = await getRegion()
  return sdk.client.fetch<HttpTypes.StoreProductListResponse>("/store/products", {
    query: {
      ...query,
      region_id: region.id,
      fields: PRODUCT_FIELDS,
      limit,
      order: "-created_at",
    },
    next: { tags: ["products", ...tags], revalidate: CATALOGUE_REVALIDATE },
    cache: "force-cache",
  })
}

export async function listProducts(query: ListQuery = {}): Promise<Product[]> {
  const { products } = await fetchProducts(query, MAX_CATALOGUE, [])
  return products
}

export async function listNewArrivals(limit = 8): Promise<Product[]> {
  const { products } = await fetchProducts({}, limit, [])
  return products
}

export async function searchProducts(q: string): Promise<Product[]> {
  const { products } = await fetchProducts({ q }, 100, [])
  return products
}

export async function getProductByHandle(handle: string): Promise<Product | undefined> {
  const { products } = await fetchProducts({ handle }, 1, [`product-${handle}`])
  return products[0]
}

export async function getProductsByHandles(handles: string[]): Promise<Product[]> {
  if (handles.length === 0) {
    return []
  }
  const all = await listProducts()
  const wanted = new Set(handles)
  return all.filter((product) => wanted.has(product.handle ?? ""))
}

/** Same category or collection, excluding the product itself. */
export async function listRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const categoryIds = product.categories?.map((category) => category.id) ?? []
  const products = categoryIds.length
    ? await listProducts({ category_id: categoryIds })
    : product.collection?.id
      ? await listProducts({ collection_id: [product.collection.id] })
      : await listProducts()
  return products.filter((candidate) => candidate.id !== product.id).slice(0, limit)
}

export type ProductDetails = {
  fabric_composition: string | null
  fabric_weight_gsm: number | null
  care_instructions: string | null
  fit: "slim" | "regular" | "relaxed" | "oversized" | null
  fit_notes: string | null
  model_measurements: string | null
  country_of_origin: string | null
  size_chart: {
    name: string
    unit: "cm" | "in"
    table: { columns: string[]; rows: { size: string; values: (number | string | null)[] }[] }
    notes: string | null
  } | null
}

/** Garment details and size chart from the backend's product-details module. */
export async function getProductDetails(productId: string): Promise<ProductDetails | null> {
  try {
    const { product_details } = await sdk.client.fetch<{ product_details: ProductDetails | null }>(
      `/store/products/${productId}/details`,
      { next: { tags: ["products", `product-details-${productId}`], revalidate: CATALOGUE_REVALIDATE }, cache: "force-cache" }
    )
    return product_details
  } catch {
    return null
  }
}
