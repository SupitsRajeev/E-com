"use client"

import type { HttpTypes } from "@medusajs/types"
import Image from "next/image"
import Link from "next/link"
import { useState, useTransition } from "react"
import { removeLineItem, updateLineItem } from "@/lib/data/cart"
import { formatPrice } from "@/lib/util/money"

type Item = HttpTypes.StoreCartLineItem

function LineItem({ item, currencyCode, onNavigate }: { item: Item; currencyCode: string; onNavigate?: () => void }) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string>()
  const variant = item.variant
  // Stock is only known when the backend returns it; otherwise the backend
  // rejects an over-stock quantity and the error is shown under the line.
  const stock = variant?.manage_inventory && !variant.allow_backorder ? variant.inventory_quantity : undefined
  const maxQuantity = typeof stock === "number" ? Math.max(item.quantity, Math.min(10, stock)) : 10
  const href = item.product_handle ? `/products/${item.product_handle}` : undefined

  const change = (quantity: number) =>
    startTransition(async () => {
      setError(undefined)
      const result = await updateLineItem(item.id, quantity)
      if (result.error) {
        setError(result.error)
      }
    })

  return (
    <li className={`flex gap-4 border-b border-stone-300 py-4 ${pending ? "opacity-60" : ""}`} aria-busy={pending}>
      <div className="relative aspect-[4/5] w-20 shrink-0 bg-stone-300">
        {item.thumbnail && <Image src={item.thumbnail} alt="" fill sizes="80px" className="object-cover" />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex justify-between gap-3">
          {href ? (
            <Link href={href} onClick={onNavigate} className="font-semibold hover:underline">
              {item.product_title}
            </Link>
          ) : (
            <span className="font-semibold">{item.product_title}</span>
          )}
          <span className="shrink-0">{formatPrice(item.total ?? item.unit_price * item.quantity, currencyCode)}</span>
        </div>
        {item.variant_title && <span className="label text-stone-600">{item.variant_title}</span>}
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-center border border-ink">
            <button type="button" className="h-9 w-9" onClick={() => change(item.quantity - 1)} disabled={pending} aria-label={`Decrease quantity of ${item.product_title}`}>
              −
            </button>
            <span className="w-8 text-center" aria-live="polite">
              {item.quantity}
            </span>
            <button
              type="button"
              className="h-9 w-9 disabled:text-stone-300"
              onClick={() => change(item.quantity + 1)}
              disabled={pending || item.quantity >= maxQuantity}
              aria-label={`Increase quantity of ${item.product_title}`}
            >
              +
            </button>
          </div>
          <button
            type="button"
            className="label text-stone-600 underline underline-offset-4 hover:text-ink"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await removeLineItem(item.id)
                if (result.error) {
                  setError(result.error)
                }
              })
            }
          >
            Remove
          </button>
        </div>
        {error && (
          <p role="alert" className="text-sm text-error">
            {error}
          </p>
        )}
      </div>
    </li>
  )
}

export function CartLines({ cart, onNavigate }: { cart: HttpTypes.StoreCart; onNavigate?: () => void }) {
  const time = (value: string | Date | null | undefined) => (value ? new Date(value).getTime() : 0)
  const items = [...(cart.items ?? [])].sort((a, b) => time(a.created_at) - time(b.created_at))
  return (
    <ul aria-label="Items in your bag">
      {items.map((item) => (
        <LineItem key={item.id} item={item} currencyCode={cart.currency_code} onNavigate={onNavigate} />
      ))}
    </ul>
  )
}
