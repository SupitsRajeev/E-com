import type { HttpTypes } from "@medusajs/types"
import { formatPrice } from "@/lib/util/money"

/** Totals block. Prices are VAT-inclusive, so VAT is shown as "included". */
export function CartSummary({ cart }: { cart: HttpTypes.StoreCart }) {
  const currency = cart.currency_code
  const discount = cart.discount_total ?? 0
  return (
    <dl className="flex flex-col gap-2 text-sm">
      <div className="flex justify-between">
        <dt>Subtotal</dt>
        <dd>{formatPrice(cart.original_item_total ?? cart.item_total, currency)}</dd>
      </div>
      {discount > 0 && (
        <div className="flex justify-between">
          <dt>Discount</dt>
          <dd>−{formatPrice(discount, currency)}</dd>
        </div>
      )}
      <div className="flex justify-between text-stone-600">
        <dt>Delivery</dt>
        <dd>Calculated at checkout</dd>
      </div>
      <div className="flex justify-between border-t border-ink pt-3 text-base font-semibold">
        <dt>Total</dt>
        <dd>{formatPrice(cart.item_total, currency)}</dd>
      </div>
      <p className="text-xs text-stone-600">Includes {formatPrice(cart.tax_total ?? 0, currency)} VAT</p>
    </dl>
  )
}
