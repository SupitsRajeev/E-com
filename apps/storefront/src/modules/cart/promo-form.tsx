"use client"

import type { HttpTypes } from "@medusajs/types"
import { useState, useTransition } from "react"
import { applyPromoCode, removePromoCode } from "@/lib/data/cart"

export function PromoForm({ cart }: { cart: HttpTypes.StoreCart }) {
  const [code, setCode] = useState("")
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()
  const applied = cart.promotions?.filter((promotion) => promotion.code) ?? []

  return (
    <div className="flex flex-col gap-2">
      <form
        className="flex"
        onSubmit={(event) => {
          event.preventDefault()
          startTransition(async () => {
            setError(undefined)
            const result = await applyPromoCode(code)
            if (result.error) {
              setError(result.error)
            } else {
              setCode("")
            }
          })
        }}
      >
        <label htmlFor="promo-code" className="sr-only">
          Discount code
        </label>
        <input
          id="promo-code"
          className="input h-12 flex-1"
          placeholder="Discount code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "promo-error" : undefined}
          autoComplete="off"
        />
        <button type="submit" className="btn btn-outline min-h-12 border-l-0 px-5" disabled={pending || !code.trim()}>
          {pending ? <span className="busy-bar" aria-label="Applying" /> : "Apply"}
        </button>
      </form>
      {error && (
        <p id="promo-error" role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
      {applied.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {applied.map((promotion) => (
            <li key={promotion.id} className="label flex items-center gap-2 bg-ink px-2 py-1 text-bone">
              {promotion.code}
              <button
                type="button"
                aria-label={`Remove code ${promotion.code}`}
                onClick={() => startTransition(async () => void (await removePromoCode(promotion.code!)))}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
