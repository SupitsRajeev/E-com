"use client"

import type { HttpTypes } from "@medusajs/types"
import { useEffect, useState } from "react"
import { getRecentlyViewed } from "@/lib/data/recent"
import { ProductGrid } from "./product-grid"

const KEY = "sc_recently_viewed"
const MAX = 8

/**
 * Remembers viewed products on this device (localStorage, no cookie) and
 * shows the others once the visitor has viewed at least two.
 */
export function RecentlyViewed({ handle }: { handle: string }) {
  const [products, setProducts] = useState<HttpTypes.StoreProduct[]>([])

  useEffect(() => {
    let stored: string[] = []
    try {
      stored = JSON.parse(window.localStorage.getItem(KEY) ?? "[]")
    } catch {
      stored = []
    }
    const others = stored.filter((item) => item !== handle)
    window.localStorage.setItem(KEY, JSON.stringify([handle, ...others].slice(0, MAX)))
    if (others.length < 1) {
      return
    }
    let cancelled = false
    getRecentlyViewed(others.slice(0, 4)).then((result) => {
      if (!cancelled) {
        setProducts(result)
      }
    })
    return () => {
      cancelled = true
    }
  }, [handle])

  if (products.length === 0) {
    return null
  }
  return (
    <section aria-labelledby="recent" className="mt-24 flex flex-col gap-8">
      <h2 id="recent" className="display text-5xl">
        Recently viewed
      </h2>
      <ProductGrid products={products} />
    </section>
  )
}
