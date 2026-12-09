"use client"

import Link from "next/link"
import { useEffect, useRef } from "react"
import { useCart } from "./cart-context"
import { CartLines } from "./cart-lines"
import { CartSummary } from "./cart-summary"
import { FreeDeliveryProgress } from "./free-delivery"
import { PromoForm } from "./promo-form"

/** Right-hand drawer on desktop, full-height sheet on mobile. */
export function CartDrawer() {
  const { cart, itemCount, isOpen, close } = useCart()
  const panel = useRef<HTMLDivElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!isOpen) {
      return
    }
    returnFocus.current = document.activeElement as HTMLElement | null
    panel.current?.focus()
    document.body.style.overflow = "hidden"
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close()
      }
      if (event.key === "Tab" && panel.current) {
        const focusable = panel.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
      returnFocus.current?.focus()
    }
  }, [isOpen, close])

  return (
    <div className={`fixed inset-0 z-50 ${isOpen ? "" : "pointer-events-none"}`} aria-hidden={!isOpen}>
      <div
        className={`absolute inset-0 bg-ink/40 transition-opacity duration-[var(--dur-panel)] ${isOpen ? "opacity-100" : "opacity-0"}`}
        onClick={close}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Your bag"
        tabIndex={-1}
        inert={!isOpen}
        className={`absolute inset-y-0 right-0 flex w-full flex-col bg-paper outline-none transition-transform duration-[var(--dur-panel)] ease-[var(--ease-in-out)] md:w-[440px] ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex h-[var(--header-height)] shrink-0 items-center justify-between border-b border-ink px-5">
          <h2 className="label">Bag ({itemCount})</h2>
          <button type="button" className="label" onClick={close}>
            Close
          </button>
        </div>

        {!cart || itemCount === 0 ? (
          <div className="flex flex-1 flex-col items-start justify-center gap-4 px-5">
            <p className="display text-5xl">Your bag is empty</p>
            <p className="text-stone-600">New pieces land every drop. Start there.</p>
            <Link href="/shop" className="btn btn-primary" onClick={close}>
              Shop new arrivals
            </Link>
          </div>
        ) : (
          <>
            <div className="shrink-0 border-b border-stone-300 px-5 py-4">
              <FreeDeliveryProgress subtotal={cart.item_total ?? 0} currencyCode={cart.currency_code} />
            </div>
            <div className="flex-1 overflow-y-auto px-5">
              <CartLines cart={cart} onNavigate={close} />
            </div>
            <div className="flex shrink-0 flex-col gap-4 border-t border-ink px-5 py-5">
              <PromoForm cart={cart} />
              <CartSummary cart={cart} />
              <Link href="/checkout" className="btn btn-primary w-full" onClick={close}>
                Checkout
              </Link>
              <Link href="/cart" className="text-center text-sm underline underline-offset-4" onClick={close}>
                View bag
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
