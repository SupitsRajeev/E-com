/**
 * Nepal reference data used by the store setup and, later, checkout address
 * validation. Province codes follow ISO 3166-2:NP; Medusa stores them
 * lower-case in addresses and geo zones.
 */
export const NEPAL_COUNTRY_CODE = "np"
export const NEPAL_CURRENCY_CODE = "npr"

/** Nepal's standard VAT rate, in percent. Prices are entered VAT-inclusive. */
export const NEPAL_VAT_RATE = 13

export const NEPAL_PROVINCES = [
  { code: "np-p1", name: "Koshi" },
  { code: "np-p2", name: "Madhesh" },
  { code: "np-p3", name: "Bagmati" },
  { code: "np-p4", name: "Gandaki" },
  { code: "np-p5", name: "Lumbini" },
  { code: "np-p6", name: "Karnali" },
  { code: "np-p7", name: "Sudurpashchim" },
] as const

/** Districts treated as "Kathmandu Valley" for delivery pricing (Phase 5). */
export const KATHMANDU_VALLEY_DISTRICTS = ["Kathmandu", "Lalitpur", "Bhaktapur"] as const

/**
 * How a Nepali address maps onto Medusa's address fields. Kept in one place so
 * checkout, admin and the courier export agree.
 */
export const NEPAL_ADDRESS_MAPPING = {
  province: "province (ISO code, e.g. np-p3)",
  city: "municipality / metropolitan city",
  address_1: "street, tole or nearest landmark",
  address_2: "optional extra line",
  postal_code: "optional",
  "metadata.district": "district name",
  "metadata.ward": "ward number (1-35)",
} as const
