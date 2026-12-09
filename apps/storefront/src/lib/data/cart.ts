"use server"

import type { HttpTypes } from "@medusajs/types"
import { updateTag } from "next/cache"
import { sdk } from "../config"
import { cartTag, getCartId, removeCartId, setCartId } from "./cookies"
import { getRegion } from "./regions"

type Cart = HttpTypes.StoreCart
export type CartActionResult = { error?: string }

const CART_FIELDS = [
  "id",
  "currency_code",
  "region_id",
  "completed_at",
  "item_subtotal",
  "item_total",
  "subtotal",
  "total",
  "tax_total",
  "discount_total",
  "shipping_total",
  "original_item_total",
  "*items",
  "*items.variant",
  "*items.variant.options",
  "+items.variant.inventory_quantity",
  "*items.product",
  "*promotions",
].join(",")

/** Customer-facing wording for errors the Medusa API returns. */
function messageOf(error: unknown): string {
  const message = error instanceof Error ? error.message : ""
  if (/inventory|stock/i.test(message)) {
    return "Sorry, we don't have that many in stock."
  }
  if (/not found/i.test(message)) {
    return "That item is no longer available."
  }
  if (message && process.env.NODE_ENV === "development") {
    return message
  }
  return "Something went wrong. Please try again."
}

/** The visitor's open cart, or null when they have none yet. */
export async function getCart(): Promise<Cart | null> {
  const cartId = await getCartId()
  if (!cartId) {
    return null
  }
  try {
    const { cart } = await sdk.client.fetch<HttpTypes.StoreCartResponse>(`/store/carts/${cartId}`, {
      query: { fields: CART_FIELDS },
      next: { tags: [cartTag(cartId)] },
      cache: "force-cache",
    })
    return cart.completed_at ? null : cart
  } catch {
    // Expired or deleted cart: behave as if there is none.
    return null
  }
}

async function getOrCreateCartId(): Promise<string> {
  const existing = await getCart()
  if (existing) {
    return existing.id
  }
  const region = await getRegion()
  const { cart } = await sdk.store.cart.create({ region_id: region.id })
  await setCartId(cart.id)
  return cart.id
}

export async function addToCart(variantId: string, quantity: number): Promise<CartActionResult> {
  if (!variantId || quantity < 1) {
    return { error: "Choose a size first." }
  }
  try {
    const cartId = await getOrCreateCartId()
    await sdk.store.cart.createLineItem(cartId, { variant_id: variantId, quantity })
    updateTag(cartTag(cartId))
    return {}
  } catch (error) {
    return { error: messageOf(error) }
  }
}

export async function updateLineItem(lineId: string, quantity: number): Promise<CartActionResult> {
  const cartId = await getCartId()
  if (!cartId) {
    return { error: "Your bag has expired. Please add the item again." }
  }
  try {
    if (quantity < 1) {
      await sdk.store.cart.deleteLineItem(cartId, lineId)
    } else {
      await sdk.store.cart.updateLineItem(cartId, lineId, { quantity })
    }
    updateTag(cartTag(cartId))
    return {}
  } catch (error) {
    return { error: messageOf(error) }
  }
}

export async function removeLineItem(lineId: string): Promise<CartActionResult> {
  return updateLineItem(lineId, 0)
}

export async function applyPromoCode(code: string): Promise<CartActionResult> {
  const cartId = await getCartId()
  const trimmed = code.trim()
  if (!cartId || !trimmed) {
    return { error: "Enter a code." }
  }
  try {
    const { cart } = await sdk.store.cart.update(cartId, { promo_codes: [trimmed] })
    updateTag(cartTag(cartId))
    const applied = cart.promotions?.some((promotion) => promotion.code?.toLowerCase() === trimmed.toLowerCase())
    return applied ? {} : { error: "That code isn't valid for this bag." }
  } catch (error) {
    return { error: messageOf(error) }
  }
}

export async function removePromoCode(code: string): Promise<CartActionResult> {
  const cartId = await getCartId()
  if (!cartId) {
    return {}
  }
  try {
    await sdk.client.fetch(`/store/carts/${cartId}/promotions`, {
      method: "DELETE",
      body: { promo_codes: [code] },
    })
    updateTag(cartTag(cartId))
    return {}
  } catch (error) {
    return { error: messageOf(error) }
  }
}

/** Forget a cart that can no longer be used (e.g. after an order is placed). */
export async function clearCart(): Promise<void> {
  await removeCartId()
}
