import type { HttpTypes } from "@medusajs/types"
import Image from "next/image"
import Link from "next/link"
import { Price } from "../common/price"
import { QuickAdd } from "./quick-add"
import {
  colourOption,
  dispatchEstimate,
  getProductPrice,
  isPreorder,
  isSoldOut,
  lowStockLine,
  productBadge,
  swatchColour,
} from "@/lib/util/product"

const BADGE_TONES = {
  ink: "bg-ink text-bone",
  signal: "bg-signal text-ink",
  muted: "bg-stone-300 text-stone-600",
} as const

type Props = { product: HttpTypes.StoreProduct; preload?: boolean; sizes?: string }

/** 4:5 product card. On pointer devices the second image fades in on hover. */
export function ProductCard({ product, preload = false, sizes = "(min-width: 1024px) 25vw, 50vw" }: Props) {
  const href = `/products/${product.handle}`
  const images = product.images ?? []
  const primary = product.thumbnail || images[0]?.url
  const secondary = images.find((image) => image.url !== primary)?.url
  const badge = productBadge(product)
  const colours = colourOption(product)?.values ?? []
  const meta = isSoldOut(product)
    ? undefined
    : isPreorder(product)
      ? dispatchEstimate(product) && `Ships ${dispatchEstimate(product)}`
      : lowStockLine(product)

  return (
    <article className="group flex flex-col gap-3">
      <div className="relative">
      <Link href={href} className="relative block aspect-[4/5] overflow-hidden bg-stone-300" aria-label={product.title}>
        {primary ? (
          <Image src={primary} alt="" fill sizes={sizes} preload={preload} className="object-cover" />
        ) : (
          <span className="label absolute inset-0 flex items-center justify-center text-stone-600">No image yet</span>
        )}
        {secondary && (
          <Image
            src={secondary}
            alt=""
            fill
            sizes={sizes}
            className="object-cover opacity-0 transition-opacity duration-[400ms] ease-[var(--ease-out)] [@media(hover:hover)]:group-hover:opacity-100"
          />
        )}
        {badge && <span className={`label absolute left-3 top-3 px-2 py-1 ${BADGE_TONES[badge.tone]}`}>{badge.label}</span>}
      </Link>
      {!isSoldOut(product) && <QuickAdd product={product} />}
      </div>
      <div className="flex flex-col gap-1 lg:flex-row lg:items-start lg:justify-between lg:gap-3">
        <h3 className="text-[15px] font-semibold leading-snug">
          <Link href={href} className="hover:underline hover:underline-offset-4">
            {product.title}
          </Link>
        </h3>
        <Price price={getProductPrice(product)} className={`text-[15px] lg:shrink-0 ${isSoldOut(product) ? "text-stone-600" : ""}`} />
      </div>
      <div className="flex min-h-4 flex-wrap items-center justify-between gap-x-3 gap-y-1">
        {colours.length > 1 && (
          <ul className="flex gap-1.5" aria-label={`${colours.length} colours`}>
            {colours.slice(0, 5).map((value) => (
              <li key={value.id} title={value.value} className="h-3 w-3 border border-stone-600" style={{ background: swatchColour(product, value.value) }} />
            ))}
          </ul>
        )}
        {meta && <span className="label text-stone-600">{meta}</span>}
      </div>
    </article>
  )
}
