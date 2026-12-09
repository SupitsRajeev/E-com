import type { HttpTypes } from "@medusajs/types"
import { colourOption, getProductPrice, isSoldOut, isVariantPurchasable, sizeOption, sizeRank, variantValue } from "./product"

type Product = HttpTypes.StoreProduct

export const PAGE_SIZE = 24

export const SORTS = {
  newest: "Newest",
  "price-asc": "Price, low to high",
  "price-desc": "Price, high to low",
} as const
export type SortKey = keyof typeof SORTS

export const PRICE_BANDS = [
  { value: "0-2000", label: "Under Rs 2,000", min: 0, max: 2000 },
  { value: "2000-4000", label: "Rs 2,000–4,000", min: 2000, max: 4000 },
  { value: "4000-8000", label: "Rs 4,000–8,000", min: 4000, max: 8000 },
  { value: "8000-", label: "Over Rs 8,000", min: 8000, max: Number.POSITIVE_INFINITY },
] as const

export type ListingParams = {
  sizes: string[]
  colours: string[]
  price?: string
  inStock: boolean
  sort: SortKey
  page: number
}

type RawParams = Record<string, string | string[] | undefined>

function list(value: string | string[] | undefined): string[] {
  if (!value) {
    return []
  }
  return (Array.isArray(value) ? value : value.split(",")).map((item) => item.trim()).filter(Boolean)
}

export function parseListingParams(raw: RawParams): ListingParams {
  const sort = typeof raw.sort === "string" && raw.sort in SORTS ? (raw.sort as SortKey) : "newest"
  const page = Math.max(1, Math.min(50, Number.parseInt(String(raw.page ?? "1"), 10) || 1))
  const price = typeof raw.price === "string" && PRICE_BANDS.some((band) => band.value === raw.price) ? raw.price : undefined
  return { sizes: list(raw.size), colours: list(raw.colour), price, inStock: raw.availability === "in-stock", sort, page }
}

/** Does any purchasable variant match the chosen sizes and colours? */
function matchesOptions(product: Product, sizes: string[], colours: string[], inStock: boolean): boolean {
  const size = sizeOption(product)
  const colour = colourOption(product)
  return (product.variants ?? []).some((variant) => {
    if (sizes.length && !sizes.includes(variantValue(variant, size?.id) ?? "")) {
      return false
    }
    if (colours.length && !colours.includes(variantValue(variant, colour?.id) ?? "")) {
      return false
    }
    return !inStock || isVariantPurchasable(product, variant)
  })
}

export function applyListing(products: Product[], params: ListingParams) {
  const band = PRICE_BANDS.find((candidate) => candidate.value === params.price)
  const filtered = products.filter((product) => {
    if ((params.sizes.length || params.colours.length || params.inStock) && !matchesOptions(product, params.sizes, params.colours, params.inStock)) {
      return false
    }
    if (params.inStock && isSoldOut(product)) {
      return false
    }
    if (band) {
      const amount = getProductPrice(product)?.amount
      if (amount === undefined || amount < band.min || amount >= band.max) {
        return false
      }
    }
    return true
  })

  const priceOf = (product: Product) => getProductPrice(product)?.amount ?? Number.POSITIVE_INFINITY
  const sorted =
    params.sort === "price-asc"
      ? [...filtered].sort((a, b) => priceOf(a) - priceOf(b))
      : params.sort === "price-desc"
        ? [...filtered].sort((a, b) => priceOf(b) - priceOf(a))
        : filtered

  const shown = sorted.slice(0, params.page * PAGE_SIZE)
  return { products: shown, total: sorted.length, hasMore: shown.length < sorted.length }
}

/** Size and colour values present in a product set, for the filter bar. */
export function listingFacets(products: Product[]) {
  const sizes = new Set<string>()
  const colours = new Set<string>()
  for (const product of products) {
    sizeOption(product)?.values?.forEach((value) => sizes.add(value.value))
    colourOption(product)?.values?.forEach((value) => colours.add(value.value))
  }
  return {
    sizes: [...sizes].sort((a, b) => sizeRank(a) - sizeRank(b)),
    colours: [...colours].sort(),
  }
}
