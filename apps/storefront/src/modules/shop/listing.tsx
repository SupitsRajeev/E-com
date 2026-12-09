import type { HttpTypes } from "@medusajs/types"
import Link from "next/link"
import { Suspense } from "react"
import { applyListing, listingFacets, parseListingParams } from "@/lib/util/listing"
import { ProductGrid } from "../products/product-grid"
import { FilterBar } from "./filter-bar"

type Props = {
  title: string
  description?: string | null
  eyebrow?: string
  products: HttpTypes.StoreProduct[]
  searchParams: Record<string, string | string[] | undefined>
  basePath: string
}

/** Shop, category and collection pages share this listing. */
export function Listing({ title, description, eyebrow, products, searchParams, basePath }: Props) {
  const params = parseListingParams(searchParams)
  const { products: shown, total, hasMore } = applyListing(products, params)
  const facets = listingFacets(products)

  const nextPage = new URLSearchParams()
  for (const [key, value] of Object.entries(searchParams)) {
    if (typeof value === "string" && key !== "page") {
      nextPage.set(key, value)
    }
  }
  nextPage.set("page", String(params.page + 1))

  return (
    <div className="page-x flex flex-col gap-8 pt-10 lg:pt-16">
      <header className="flex flex-col gap-4">
        {eyebrow && <p className="label text-stone-600">{eyebrow}</p>}
        <h1 className="display text-[56px] md:text-[88px] lg:text-[120px]">{title}</h1>
        {description && <p className="max-w-2xl text-lg">{description}</p>}
      </header>

      <Suspense>
        <FilterBar facets={facets} total={total} />
      </Suspense>

      {shown.length > 0 ? (
        <ProductGrid products={shown} preloadFirst={4} />
      ) : (
        <div className="flex flex-col items-start gap-4 py-16">
          <p className="display text-5xl">Nothing matches</p>
          <p className="text-stone-600">Try fewer filters, or see everything in this section.</p>
          <Link href={basePath} className="btn btn-outline">
            Clear filters
          </Link>
        </div>
      )}

      {hasMore && (
        <div className="flex flex-col items-center gap-3 pt-4">
          <p className="label text-stone-600">
            Showing {shown.length} of {total}
          </p>
          <Link href={`${basePath}?${nextPage.toString()}`} scroll={false} className="btn btn-outline">
            Load more
          </Link>
        </div>
      )}
    </div>
  )
}
