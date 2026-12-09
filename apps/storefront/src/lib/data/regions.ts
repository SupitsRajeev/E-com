import "server-only"
import type { HttpTypes } from "@medusajs/types"
import { sdk } from "../config"

const STORE_COUNTRY = "np"

/** The Nepal region: currency, tax and payment settings for every price shown. */
export async function getRegion(): Promise<HttpTypes.StoreRegion> {
  const { regions } = await sdk.client.fetch<HttpTypes.StoreRegionListResponse>("/store/regions", {
    query: { fields: "id,name,currency_code,*countries" },
    next: { tags: ["regions"], revalidate: 3600 },
    cache: "force-cache",
  })
  const region =
    regions.find((candidate) => candidate.countries?.some((country) => country.iso_2 === STORE_COUNTRY)) ??
    regions[0]
  if (!region) {
    throw new Error("No region is set up in Medusa. Run the backend migrations first.")
  }
  return region
}
