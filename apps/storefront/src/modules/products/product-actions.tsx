"use client"

import type { HttpTypes } from "@medusajs/types"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useRef, useState, useTransition } from "react"
import { addToCart } from "@/lib/data/cart"
import {
  availableQuantity,
  colourOption,
  getProductPrice,
  getVariantPrice,
  isPreorder,
  isSoldOut,
  isVariantPurchasable,
  orderedOptions,
  swatchColour,
  variantValue,
} from "@/lib/util/product"
import { Price } from "../common/price"
import { useCart } from "../cart/cart-context"
import { type Selection, useProductSelection } from "./product-selection"

type Product = HttpTypes.StoreProduct

const MAX_PER_ORDER = 10

function matchVariant(product: Product, selection: Selection) {
  const options = product.options ?? []
  if (options.some((option) => !selection[option.id])) {
    return undefined
  }
  return product.variants?.find((variant) =>
    options.every((option) => variantValue(variant, option.id) === selection[option.id])
  )
}

export function ProductActions({ product }: { product: Product }) {
  const router = useRouter()
  const { open } = useCart()
  const { selection, choose } = useProductSelection()
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()
  const [showSticky, setShowSticky] = useState(false)
  const ctaRef = useRef<HTMLDivElement>(null)

  const colour = colourOption(product)
  const variant = matchVariant(product, selection)
  const preorder = isPreorder(product)
  const purchasable = variant ? isVariantPurchasable(product, variant) : !isSoldOut(product)
  const stock = variant ? availableQuantity(variant) : undefined
  const price = variant ? getVariantPrice(variant) : getProductPrice(product)
  const maxQuantity = Math.min(MAX_PER_ORDER, stock && Number.isFinite(stock) && !variant?.allow_backorder ? stock : MAX_PER_ORDER)

  const missing = (product.options ?? []).find((option) => !selection[option.id])
  const ctaLabel = !purchasable ? "Sold out" : missing ? `Select a ${missing.title.toLowerCase()}` : preorder ? "Pre-order" : "Add to bag"

  /** For each option value: can it still be bought, given the other choices? */
  const isValueAvailable = useMemo(
    () => (optionId: string, value: string) =>
      (product.variants ?? []).some(
        (candidate) =>
          variantValue(candidate, optionId) === value &&
          Object.entries(selection).every(([otherId, otherValue]) => otherId === optionId || variantValue(candidate, otherId) === otherValue) &&
          isVariantPurchasable(product, candidate)
      ),
    [product, selection]
  )

  useEffect(() => {
    const target = ctaRef.current
    if (!target) {
      return
    }
    const observer = new IntersectionObserver(([entry]) => setShowSticky(!entry.isIntersecting && entry.boundingClientRect.top < 0))
    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  const submit = (thenCheckout: boolean) => {
    if (!variant) {
      setError(missing ? `Choose a ${missing.title.toLowerCase()} first.` : "This combination isn't available.")
      return
    }
    startTransition(async () => {
      setError(undefined)
      const result = await addToCart(variant.id, quantity)
      if (result.error) {
        setError(result.error)
        return
      }
      if (thenCheckout) {
        router.push("/checkout")
      } else {
        open()
      }
    })
  }

  let stockLine: string | undefined
  if (variant && purchasable) {
    if (preorder) {
      stockLine = "Pre-order: reserved now, ships on the dispatch date"
    } else if (stock !== undefined && Number.isFinite(stock) && stock <= 3) {
      stockLine = `Only ${stock} left`
    } else {
      stockLine = "In stock, ready to ship"
    }
  }

  const button = (sticky: boolean) => (
    <button
      type="button"
      onClick={() => submit(false)}
      disabled={pending || !purchasable}
      aria-busy={pending}
      className={`btn w-full ${preorder ? "btn-signal" : "btn-primary"} ${sticky ? "" : "flex-1"}`}
    >
      {pending ? (
        <>
          <span className="busy-bar" aria-hidden="true" />
          Adding
        </>
      ) : (
        ctaLabel
      )}
    </button>
  )

  return (
    <div className="flex flex-col gap-6">
      <Price price={price} className="text-xl" />
      <p className="-mt-4 text-sm text-stone-600">VAT included</p>

      {orderedOptions(product).map((option) => {
        const isColour = option.id === colour?.id
        const chosen = selection[option.id]
        return (
          <fieldset key={option.id} className="flex flex-col gap-3">
            <legend className="mb-3 text-sm font-semibold">
              {option.title}: <span className="font-normal">{chosen ?? "choose one"}</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {(option.values ?? []).map((value) => {
                const selected = chosen === value.value
                const available = isValueAvailable(option.id, value.value)
                const pick = () => {
                  setError(undefined)
                  setQuantity(1)
                  choose(option.id, value.value)
                }
                return isColour ? (
                  <button
                    key={value.id}
                    type="button"
                    onClick={pick}
                    aria-pressed={selected}
                    aria-label={`${value.value}${available ? "" : ", sold out"}`}
                    className={`h-10 w-10 border ${selected ? "outline outline-2 outline-offset-2 outline-ink" : "border-stone-600"} ${available ? "" : "opacity-40"}`}
                    style={{ background: swatchColour(product, value.value) }}
                  />
                ) : (
                  <button
                    key={value.id}
                    type="button"
                    onClick={pick}
                    aria-pressed={selected}
                    aria-disabled={!available}
                    aria-label={available ? value.value : `${value.value}, sold out`}
                    className={`min-h-12 min-w-14 border px-3 font-semibold transition-colors duration-[var(--dur-micro)] ${
                      selected ? "border-ink bg-ink text-bone" : "border-ink bg-transparent hover:bg-paper"
                    } ${available ? "" : "border-stone-300 text-stone-600 line-through"}`}
                  >
                    {value.value}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )
      })}

      <p role="status" className={`text-sm ${purchasable ? "text-success" : "text-error"}`}>
        {variant && !purchasable ? "This size is sold out" : stockLine}
      </p>

      <div ref={ctaRef} className="flex gap-3">
        <div className="flex items-center border border-ink">
          <button type="button" className="h-14 w-11" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1} aria-label="Decrease quantity">
            −
          </button>
          <span className="w-8 text-center" aria-live="polite" aria-label={`Quantity ${quantity}`}>
            {quantity}
          </span>
          <button
            type="button"
            className="h-14 w-11 disabled:text-stone-300"
            onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
            disabled={quantity >= maxQuantity}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
        {button(false)}
      </div>
      {purchasable && !preorder && (
        <button type="button" className="btn btn-outline w-full" onClick={() => submit(true)} disabled={pending}>
          Buy now
        </button>
      )}
      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}

      {variant?.sku && <p className="label text-stone-600">SKU {variant.sku}</p>}

      <div
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-ink bg-bone p-3 transition-transform duration-[var(--dur-panel)] md:hidden ${
          showSticky ? "translate-y-0" : "translate-y-full"
        }`}
        aria-hidden={!showSticky}
        inert={!showSticky}
      >
        {button(true)}
      </div>
    </div>
  )
}
