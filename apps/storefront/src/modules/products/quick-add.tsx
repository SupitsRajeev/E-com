"use client"

import type { HttpTypes } from "@medusajs/types"
import { useEffect, useRef, useState, useTransition } from "react"
import { addToCart } from "@/lib/data/cart"
import { colourOption, isVariantPurchasable, orderedOptions, sizeOption, swatchColour, variantValue } from "@/lib/util/product"
import { useCart } from "../cart/cart-context"

type Product = HttpTypes.StoreProduct

/**
 * "+" on a product card. Opens a small sheet: pick a colour (if several),
 * tap a size and it goes straight into the bag.
 */
export function QuickAdd({ product }: { product: Product }) {
  const { open: openCart } = useCart()
  const [isOpen, setIsOpen] = useState(false)
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()
  const colour = colourOption(product)
  const size = sizeOption(product)
  const [chosenColour, setChosenColour] = useState(colour?.values?.[0]?.value)
  const trigger = useRef<HTMLButtonElement>(null)
  const sheet = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) {
      return
    }
    sheet.current?.querySelector<HTMLElement>("button")?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [isOpen])

  const variants = (product.variants ?? []).filter((variant) => !colour || variantValue(variant, colour.id) === chosenColour)
  const sizes = size ? (orderedOptions(product).find((option) => option.id === size.id)?.values ?? []) : []

  const add = (variant: HttpTypes.StoreProductVariant | undefined) => {
    if (!variant) {
      return
    }
    startTransition(async () => {
      setError(undefined)
      const result = await addToCart(variant.id, 1)
      if (result.error) {
        setError(result.error)
        return
      }
      setIsOpen(false)
      openCart()
    })
  }

  // Single-variant products (e.g. one-size totes) add directly.
  const single = (product.variants ?? []).length === 1 ? product.variants![0] : undefined

  return (
    <>
      <button
        ref={trigger}
        type="button"
        onClick={() => (single ? add(single) : setIsOpen(true))}
        disabled={pending}
        aria-haspopup={single ? undefined : "dialog"}
        aria-label={`Quick add ${product.title}`}
        className="absolute bottom-3 right-3 z-10 flex h-10 w-10 items-center justify-center border border-ink bg-bone text-xl transition-[opacity,transform,background-color] duration-[var(--dur-ui)] ease-[var(--ease-out)] hover:bg-ink hover:text-bone [@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:translate-y-0 [@media(hover:hover)]:focus-visible:opacity-100"
      >
        {pending ? <span className="busy-bar" aria-hidden="true" /> : <span aria-hidden="true">+</span>}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`Quick add ${product.title}`}>
          <div className="absolute inset-0 bg-ink/40" onClick={() => setIsOpen(false)} />
          <div
            ref={sheet}
            className="absolute inset-x-0 bottom-0 flex flex-col gap-5 border-t border-ink bg-paper p-5 md:inset-x-auto md:bottom-auto md:left-1/2 md:top-1/2 md:w-[420px] md:-translate-x-1/2 md:-translate-y-1/2 md:border"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-semibold">{product.title}</h2>
              <button type="button" className="label" onClick={() => setIsOpen(false)}>
                Close
              </button>
            </div>
            {colour && (colour.values?.length ?? 0) > 1 && (
              <fieldset>
                <legend className="mb-2 text-sm">
                  Colour: <strong>{chosenColour}</strong>
                </legend>
                <div className="flex gap-2">
                  {colour.values!.map((value) => (
                    <button
                      key={value.id}
                      type="button"
                      onClick={() => setChosenColour(value.value)}
                      aria-pressed={chosenColour === value.value}
                      aria-label={value.value}
                      className={`h-9 w-9 border ${chosenColour === value.value ? "outline outline-2 outline-offset-2 outline-ink" : "border-stone-600"}`}
                      style={{ background: swatchColour(product, value.value) }}
                    />
                  ))}
                </div>
              </fieldset>
            )}
            <fieldset>
              <legend className="mb-2 text-sm">Tap a size to add it to your bag</legend>
              <div className="flex flex-wrap gap-2">
                {(sizes.length ? sizes : [{ id: "only", value: "Add" }]).map((value) => {
                  const variant = size ? variants.find((candidate) => variantValue(candidate, size.id) === value.value) : variants[0]
                  const available = Boolean(variant && isVariantPurchasable(product, variant))
                  return (
                    <button
                      key={value.id}
                      type="button"
                      disabled={!available || pending}
                      onClick={() => add(variant)}
                      aria-label={available ? `Add size ${value.value}` : `${value.value}, sold out`}
                      className="min-h-12 min-w-14 border border-ink px-3 font-semibold hover:bg-ink hover:text-bone disabled:border-stone-300 disabled:text-stone-600 disabled:line-through disabled:hover:bg-transparent"
                    >
                      {value.value}
                    </button>
                  )
                })}
              </div>
            </fieldset>
            {pending && <p className="label text-stone-600">Adding…</p>}
            {error && (
              <p role="alert" className="text-sm text-error">
                {error}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  )
}
