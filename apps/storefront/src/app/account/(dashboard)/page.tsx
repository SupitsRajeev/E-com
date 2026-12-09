import type { Metadata } from "next"
import Link from "next/link"
import { listOrders } from "@/lib/data/customer"
import { formatPrice } from "@/lib/util/money"
import { orderDate, orderProgress } from "@/lib/util/order"

export const metadata: Metadata = { title: "Your orders", robots: { index: false } }

export default async function OrdersPage() {
  const orders = await listOrders()
  return (
    <section aria-labelledby="orders-title" className="flex flex-col gap-6">
      <h2 id="orders-title" className="label">
        Orders
      </h2>
      {orders.length === 0 ? (
        <div className="flex flex-col items-start gap-4 border-t border-ink pt-6">
          <p className="text-lg">No orders yet.</p>
          <Link href="/shop" className="btn btn-primary">
            Start shopping
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col border-t border-ink">
          {orders.map((order) => {
            const progress = orderProgress(order)
            const count = order.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0
            return (
              <li key={order.id} className="border-b border-stone-300">
                <Link href={`/account/orders/${order.id}`} className="grid grid-cols-2 gap-2 py-4 hover:bg-paper md:grid-cols-4 md:items-center">
                  <span className="font-semibold">#{order.display_id}</span>
                  <span className="text-stone-600">{orderDate(order)}</span>
                  <span className={`label ${progress.cancelled ? "text-error" : ""}`}>{progress.label}</span>
                  <span className="md:text-right">
                    {formatPrice(order.total, order.currency_code)} · {count} {count === 1 ? "item" : "items"}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
