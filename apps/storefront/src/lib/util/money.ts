/**
 * Formats a Medusa amount (major units, e.g. 4500 = Rs 4,500) for display.
 * Uses South Asian digit grouping (1,25,000), as Nepali shoppers expect.
 */
export function formatPrice(amount: number | null | undefined, currencyCode = "npr"): string {
  if (amount === null || amount === undefined) {
    return ""
  }
  if (currencyCode.toLowerCase() === "npr") {
    const digits = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount)
    return `Rs ${digits}`
  }
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: currencyCode.toUpperCase(),
  }).format(amount)
}
