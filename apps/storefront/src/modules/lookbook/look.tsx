"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"

export type HotspotProduct = { handle: string; title: string; price: string; thumbnail?: string | null; soldOut: boolean }
export type LookData = {
  image: { url: string; alt: string; width: number; height: number }
  caption?: string | null
  index: number
  total: number
  hotspots: { id: string; x: number; y: number; product: HotspotProduct }[]
}

/** One look: image with numbered dots. Desktop shows a card beside the dot; phones get a bottom sheet. */
export function Look({ look, preload }: { look: LookData; preload: boolean }) {
  const [active, setActive] = useState<string | null>(null)
  const current = look.hotspots.find((spot) => spot.id === active)

  useEffect(() => {
    if (!active) {
      return
    }
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setActive(null)
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [active])

  return (
    <figure className="flex flex-col gap-4">
      <div className="relative aspect-[3/2] w-full overflow-hidden bg-stone-300">
        <Image src={look.image.url} alt={look.image.alt} fill preload={preload} sizes="100vw" className="object-cover" />
        {look.hotspots.map((spot, index) => (
          <button
            key={spot.id}
            type="button"
            onClick={() => setActive(active === spot.id ? null : spot.id)}
            aria-expanded={active === spot.id}
            aria-label={`Look ${look.index}, piece ${index + 1}: ${spot.product.title}`}
            className={`absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-ink font-mono text-sm font-medium transition-colors duration-[var(--dur-ui)] ${
              active === spot.id ? "bg-signal text-ink" : "bg-bone text-ink hover:bg-signal"
            }`}
            style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
          >
            {index + 1}
          </button>
        ))}
        {current && (
          <div
            className="absolute z-10 hidden w-64 border border-ink bg-paper p-3 md:block"
            style={{
              left: `min(calc(${current.x}% + 24px), calc(100% - 17rem))`,
              top: `min(calc(${current.y}% - 20px), calc(100% - 10rem))`,
            }}
          >
            <HotspotCard product={current.product} />
          </div>
        )}
      </div>

      {current && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label={current.product.title}>
          <div className="absolute inset-0 bg-ink/40" onClick={() => setActive(null)} />
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-4 bg-paper p-5">
            <HotspotCard product={current.product} />
            <button type="button" className="label self-end" onClick={() => setActive(null)} autoFocus>
              Close
            </button>
          </div>
        </div>
      )}

      <figcaption className="flex flex-wrap items-baseline justify-between gap-3">
        <span className="label text-stone-600">
          Look {String(look.index).padStart(2, "0")} / {String(look.total).padStart(2, "0")}
        </span>
        {look.caption && <span className="text-stone-600">{look.caption}</span>}
      </figcaption>

      {look.hotspots.length > 0 && (
        <ol className="flex flex-col border-t border-stone-300">
          {look.hotspots.map((spot, index) => (
            <li key={spot.id} className="flex items-center justify-between gap-4 border-b border-stone-300 py-3">
              <span className="flex items-center gap-3">
                <span className="label w-6">{index + 1}</span>
                <strong className="font-semibold">{spot.product.title}</strong>
              </span>
              <span className="flex items-center gap-4">
                <span className={spot.product.soldOut ? "text-stone-600" : ""}>{spot.product.soldOut ? "Sold out" : spot.product.price}</span>
                <Link href={`/products/${spot.product.handle}`} className="text-link">
                  Shop
                </Link>
              </span>
            </li>
          ))}
        </ol>
      )}
    </figure>
  )
}

function HotspotCard({ product }: { product: HotspotProduct }) {
  return (
    <div className="flex gap-3">
      <div className="relative aspect-[4/5] w-16 shrink-0 bg-stone-300">
        {product.thumbnail && <Image src={product.thumbnail} alt="" fill sizes="64px" className="object-cover" />}
      </div>
      <div className="flex flex-col gap-1">
        <strong className="text-[15px] font-semibold leading-snug">{product.title}</strong>
        <span className="text-sm">{product.soldOut ? "Sold out" : product.price}</span>
        <Link href={`/products/${product.handle}`} className="text-link mt-1 text-xs">
          View piece →
        </Link>
      </div>
    </div>
  )
}
