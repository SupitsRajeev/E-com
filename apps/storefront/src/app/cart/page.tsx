import type { Metadata } from "next"
import Link from "next/link"
import { getCart } from "@/lib/data/cart"
import { CartLines } from "@/modules/cart/cart-lines"
import { CartSummary } from "@/modules/cart/cart-summary"
import { FreeDeliveryProgress } from "@/modules/cart/free-delivery"
import { PromoForm } from "@/modules/cart/promo-form"

export const metadata: Metadata = { title: "Bag", robots: { index: false } }

export default async function CartPage() {
  const cart = await getCart()
  const empty = !cart || (cart.items?.length ?? 0) === 0

  return (
    <div className="page-x flex flex-col gap-8 pt-10 lg:pt-16">
      <h1 className="display text-[56px] md:text-[88px]">Bag</h1>
      {empty ? (
        <div className="flex flex-col items-start gap-4">
          <p className="text-lg">Your bag is empty.</p>
          <Link href="/shop" className="btn btn-primary">
            Shop new arrivals
          </Link>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
          <div className="flex flex-col gap-4">
            <FreeDeliveryProgress subtotal={cart.item_total ?? 0} currencyCode={cart.currency_code} />
            <CartLines cart={cart} />
          </div>
          <aside className="flex flex-col gap-5 self-start border border-ink bg-paper p-6 lg:sticky lg:top-[calc(var(--header-height)+24px)]">
            <PromoForm cart={cart} />
            <CartSummary cart={cart} />
            <Link href="/checkout" className="btn btn-primary w-full">
              Checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  )
}
