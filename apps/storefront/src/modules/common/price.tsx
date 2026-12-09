import type { PriceInfo } from "@/lib/util/product"
import { formatPrice } from "@/lib/util/money"

type Props = { price: PriceInfo | undefined; className?: string }

/** Price with sale strike-through. Sale prices use Signal, never colour alone. */
export function Price({ price, className = "" }: Props) {
  if (!price) {
    return <span className={className}>Price on request</span>
  }
  const amount = formatPrice(price.amount, price.currencyCode)
  if (!price.onSale) {
    return <span className={className}>{price.varies ? `From ${amount}` : amount}</span>
  }
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2 ${className}`}>
      <s className="text-stone-600">
        <span className="sr-only">Was </span>
        {formatPrice(price.original, price.currencyCode)}
      </s>
      <span>
        <span className="sr-only">Now </span>
        {price.varies ? `From ${amount}` : amount}
      </span>
    </span>
  )
}
