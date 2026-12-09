import type { HttpTypes } from "@medusajs/types"

type Product = HttpTypes.StoreProduct
type Variant = HttpTypes.StoreProductVariant

const NEW_FOR_DAYS = 30
const LOW_STOCK_AT = 3

const COLOUR_TITLES = ["colour", "color"]
const SIZE_TITLES = ["size"]

/** The product's option whose title matches one of the given names. */
export function findOption(product: Product, titles: string[]) {
  return product.options?.find((option) => titles.includes(option.title?.toLowerCase() ?? ""))
}

const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL", "ONE SIZE"]

/** Sort key for sizes: letter sizes in garment order, then numeric (waist) sizes. */
export function sizeRank(value: string): number {
  const index = SIZE_ORDER.indexOf(value.toUpperCase())
  return index === -1 ? 100 + (Number.parseFloat(value) || 0) : index
}

/** Options in display order (colour first, size last) with size values sorted. */
export function orderedOptions(product: Product) {
  const rank = (title: string) => (COLOUR_TITLES.includes(title.toLowerCase()) ? 0 : SIZE_TITLES.includes(title.toLowerCase()) ? 2 : 1)
  return [...(product.options ?? [])]
    .sort((a, b) => rank(a.title ?? "") - rank(b.title ?? ""))
    .map((option) =>
      SIZE_TITLES.includes(option.title?.toLowerCase() ?? "")
        ? { ...option, values: [...(option.values ?? [])].sort((a, b) => sizeRank(a.value) - sizeRank(b.value)) }
        : option
    )
}

export function colourOption(product: Product) {
  return findOption(product, COLOUR_TITLES)
}

export function sizeOption(product: Product) {
  return findOption(product, SIZE_TITLES)
}

/** The value a variant has for an option, e.g. "M" for Size. */
export function variantValue(variant: Variant, optionId: string | undefined): string | undefined {
  if (!optionId) {
    return undefined
  }
  return variant.options?.find((value) => value.option_id === optionId)?.value
}

/** Units a customer can buy now; Infinity when stock is not tracked. */
export function availableQuantity(variant: Variant): number {
  if (!variant.manage_inventory) {
    return Number.POSITIVE_INFINITY
  }
  return Math.max(0, variant.inventory_quantity ?? 0)
}

export function isPreorder(product: Product): boolean {
  return product.metadata?.preorder === true || product.metadata?.preorder === "true"
}

/** Dispatch estimate text for pre-order products, from product metadata. */
export function dispatchEstimate(product: Product): string | undefined {
  const value = product.metadata?.dispatch_estimate
  return typeof value === "string" && value ? value : undefined
}

export function isVariantPurchasable(product: Product, variant: Variant): boolean {
  return availableQuantity(variant) > 0 || Boolean(variant.allow_backorder) || isPreorder(product)
}

export function isSoldOut(product: Product): boolean {
  const variants = product.variants ?? []
  return variants.length > 0 && variants.every((variant) => !isVariantPurchasable(product, variant))
}

export function isNew(product: Product, now = Date.now()): boolean {
  if (!product.created_at) {
    return false
  }
  const ageDays = (now - new Date(product.created_at).getTime()) / 86_400_000
  return ageDays <= NEW_FOR_DAYS
}

export type PriceInfo = {
  amount: number
  original: number
  currencyCode: string
  onSale: boolean
  percentOff: number
  /** True when variants have different prices ("From Rs ..."). */
  varies: boolean
}

function variantPrice(variant: Variant) {
  const price = variant.calculated_price
  if (!price || price.calculated_amount === null || price.calculated_amount === undefined) {
    return undefined
  }
  return {
    amount: price.calculated_amount,
    original: price.original_amount ?? price.calculated_amount,
    currencyCode: price.currency_code ?? "npr",
  }
}

export function getVariantPrice(variant: Variant | undefined): PriceInfo | undefined {
  const price = variant && variantPrice(variant)
  if (!price) {
    return undefined
  }
  const onSale = price.amount < price.original
  return {
    ...price,
    onSale,
    percentOff: onSale ? Math.round((1 - price.amount / price.original) * 100) : 0,
    varies: false,
  }
}

/** The cheapest variant's price, used on cards and before a size is picked. */
export function getProductPrice(product: Product): PriceInfo | undefined {
  const prices = (product.variants ?? [])
    .map(variantPrice)
    .filter((price): price is NonNullable<typeof price> => Boolean(price))
  if (prices.length === 0) {
    return undefined
  }
  const cheapest = prices.reduce((min, price) => (price.amount < min.amount ? price : min))
  const onSale = cheapest.amount < cheapest.original
  return {
    ...cheapest,
    onSale,
    percentOff: onSale ? Math.round((1 - cheapest.amount / cheapest.original) * 100) : 0,
    varies: prices.some((price) => price.amount !== cheapest.amount),
  }
}

/** A short stock line such as "Only 2 left in M", or undefined when stock is healthy. */
export function lowStockLine(product: Product): string | undefined {
  const size = sizeOption(product)
  for (const variant of product.variants ?? []) {
    const quantity = availableQuantity(variant)
    if (quantity > 0 && quantity <= LOW_STOCK_AT) {
      const label = variantValue(variant, size?.id)
      return label ? `Only ${quantity} left in ${label}` : `Only ${quantity} left`
    }
  }
  return undefined
}

export type Badge = { label: string; tone: "ink" | "signal" | "muted" }

/** One badge per card, most important first. */
export function productBadge(product: Product): Badge | undefined {
  if (isSoldOut(product)) {
    return { label: "Sold out", tone: "muted" }
  }
  if (isPreorder(product)) {
    return { label: "Pre-order", tone: "signal" }
  }
  const price = getProductPrice(product)
  if (price?.onSale) {
    return { label: `-${price.percentOff}%`, tone: "signal" }
  }
  if (isNew(product)) {
    return { label: "New", tone: "ink" }
  }
  return undefined
}

/** Display colours for swatches. Products can override with metadata.swatches = { Black: "#111" }. */
const SWATCHES: Record<string, string> = {
  black: "#0e0e0e",
  ink: "#1b1d22",
  white: "#ffffff",
  bone: "#e9e4d8",
  cream: "#efe6d2",
  grey: "#8a8a86",
  gray: "#8a8a86",
  stone: "#a59f92",
  olive: "#5b5e3a",
  khaki: "#a8996b",
  navy: "#1d2740",
  brown: "#5a3e2b",
  red: "#a3231f",
  blue: "#2f4f8f",
  green: "#2f5a3c",
}

export function swatchColour(product: Product, name: string): string {
  const custom = product.metadata?.swatches as Record<string, string> | undefined
  return custom?.[name] ?? SWATCHES[name.toLowerCase()] ?? "#c9c5bc"
}
