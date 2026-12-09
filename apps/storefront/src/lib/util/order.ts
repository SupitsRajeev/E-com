import type { HttpTypes } from "@medusajs/types"

export const ORDER_STEPS = ["Placed", "Confirmed", "Packed", "Dispatched", "Delivered"] as const
export type OrderStep = (typeof ORDER_STEPS)[number]

/** Maps Medusa's separate order, payment and fulfilment statuses onto the customer-facing track. */
export function orderProgress(order: HttpTypes.StoreOrder): { step: number; label: string; cancelled: boolean } {
  if (order.status === "canceled") {
    return { step: -1, label: "Cancelled", cancelled: true }
  }
  const fulfilment = order.fulfillment_status
  const payment = order.payment_status
  let step = 0
  if (payment === "captured" || payment === "authorized" || payment === "partially_captured") step = 1
  if (fulfilment === "fulfilled" || fulfilment === "partially_fulfilled") step = 2
  if (fulfilment === "shipped" || fulfilment === "partially_shipped") step = 3
  if (fulfilment === "delivered" || fulfilment === "partially_delivered" || order.status === "completed") step = 4
  return { step, label: ORDER_STEPS[step], cancelled: false }
}

export function orderDate(order: HttpTypes.StoreOrder): string {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Kathmandu" }).format(new Date(order.created_at))
}
