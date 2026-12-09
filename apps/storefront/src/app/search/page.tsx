import type { Metadata } from "next"
import { searchProducts } from "@/lib/data/products"
import { ProductGrid } from "@/modules/products/product-grid"

export const metadata: Metadata = { title: "Search", robots: { index: false } }

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const { q } = await searchParams
  const query = typeof q === "string" ? q.trim().slice(0, 100) : ""
  const results = query ? await searchProducts(query) : []

  return (
    <div className="page-x flex flex-col gap-8 pt-10 lg:pt-16">
      <h1 className="display text-[56px] md:text-[88px]">Search</h1>
      <form action="/search" role="search" className="flex max-w-2xl">
        <label htmlFor="q" className="sr-only">
          Search products
        </label>
        <input id="q" name="q" type="search" defaultValue={query} placeholder="Hoodie, cargo, black…" className="input flex-1" autoFocus={!query} />
        <button type="submit" className="btn btn-primary min-h-[52px]">
          Search
        </button>
      </form>
      {query && (
        <p className="label text-stone-600" aria-live="polite">
          {results.length} {results.length === 1 ? "result" : "results"} for “{query}”
        </p>
      )}
      {results.length > 0 && <ProductGrid products={results} />}
      {query && results.length === 0 && <p className="text-lg">Nothing found. Try a shorter word, like “tee” or “jacket”.</p>}
    </div>
  )
}
