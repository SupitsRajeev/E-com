import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getCustomer, getOrder } from "@/lib/data/customer"
import { formatPrice } from "@/lib/util/money"
import { ORDER_STEPS, orderDate, orderProgress } from "@/lib/util/order"

export const metadata: Metadata = { title: "Order", robots: { index: false } }

export default async function OrderPage({ params }: PageProps<"/account/orders/[id]">) {
  const { id } = await params
  const [order, customer] = await Promise.all([getOrder(id), getCustomer()])
  // Only the owner sees an order from their account.
  if (!order || !customer || order.customer_id !== customer.id) {
    notFound()
  }
  const progress = orderProgress(order)
  const address = order.shipping_address
  const currency = order.currency_code

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="display text-5xl">Order #{order.display_id}</h2>
        <span className="text-stone-600">Placed {orderDate(order)}</span>
      </div>

      {progress.cancelled ? (
        <p className="label text-error">This order was cancelled</p>
      ) : (
        <ol className="grid grid-cols-5 gap-1" aria-label={`Order status: ${progress.label}`}>
          {ORDER_STEPS.map((step, index) => (
            <li key={step} className="flex flex-col gap-2" aria-current={index === progress.step ? "step" : undefined}>
              <span className={`h-1 ${index <= progress.step ? "bg-ink" : "bg-stone-300"}`} />
              <span className={`label text-[10px] md:text-xs ${index <= progress.step ? "" : "text-stone-600"}`}>{step}</span>
            </li>
          ))}
        </ol>
      )}

      <ul className="flex flex-col border-t border-ink">
        {order.items?.map((item) => (
          <li key={item.id} className="flex gap-4 border-b border-stone-300 py-4">
            <div className="relative aspect-[4/5] w-16 shrink-0 bg-stone-300">
              {item.thumbnail && <Image src={item.thumbnail} alt="" fill sizes="64px" className="object-cover" />}
            </div>
            <div className="flex flex-1 flex-col gap-1">
              {item.product_handle ? (
                <Link href={`/products/${item.product_handle}`} className="font-semibold hover:underline">
                  {item.product_title}
                </Link>
              ) : (
                <span className="font-semibold">{item.product_title}</span>
              )}
              <span className="label text-stone-600">
                {item.variant_title} · Qty {item.quantity}
              </span>
            </div>
            <span>{formatPrice(item.total, currency)}</span>
          </li>
        ))}
      </ul>

      <div className="grid gap-10 md:grid-cols-2">
        {address && (
          <div className="flex flex-col gap-1">
            <h3 className="label mb-2">Delivery address</h3>
            <span>
              {address.first_name} {address.last_name}
            </span>
            <span>{address.address_1}</span>
            {address.address_2 && <span>{address.address_2}</span>}
            <span>
              {address.city}
              {typeof address.metadata?.ward !== "undefined" && `, Ward ${address.metadata.ward}`}
              {typeof address.metadata?.district === "string" && `, ${address.metadata.district}`}
            </span>
            {address.phone && <span>{address.phone}</span>}
          </div>
        )}
        <dl className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatPrice(order.item_total, currency)}</dd>
          </div>
          {(order.discount_total ?? 0) > 0 && (
            <div className="flex justify-between">
              <dt>Discount</dt>
              <dd>−{formatPrice(order.discount_total, currency)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd>{formatPrice(order.shipping_total, currency)}</dd>
          </div>
          <div className="flex justify-between border-t border-ink pt-3 text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatPrice(order.total, currency)}</dd>
          </div>
          <p className="text-xs text-stone-600">Includes {formatPrice(order.tax_total ?? 0, currency)} VAT</p>
        </dl>
      </div>
      <Link href="/account" className="text-link">
        ← All orders
      </Link>
    </div>
  )
}
