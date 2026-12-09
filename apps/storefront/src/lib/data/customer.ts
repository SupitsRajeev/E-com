"use server"

import type { HttpTypes } from "@medusajs/types"
import { redirect } from "next/navigation"
import { updateTag } from "next/cache"
import { sdk } from "../config"
import { cartTag, getAuthHeaders, getCartId, removeAuthToken, setAuthToken } from "./cookies"

export type FormState = { error?: string; success?: string; fields?: Record<string, string> }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const NEPAL_MOBILE = /^9[78]\d{8}$/

function field(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim()
}

/** Medusa's own messages are technical; customers get plain ones. */
function friendly(error: unknown, fallback: string): string {
  const message = error instanceof Error ? error.message : ""
  if (/invalid email or password|unauthorized/i.test(message)) {
    return "That email and password don't match. Try again or reset your password."
  }
  if (/already exists|identity with email already/i.test(message)) {
    return "An account with this email already exists. Log in instead."
  }
  return process.env.NODE_ENV === "development" && message ? message : fallback
}

/** Auth calls go straight to the HTTP API so no token is ever kept in the shared SDK instance. */
async function emailpass(path: "" | "/register", email: string, password: string): Promise<string> {
  const { token } = await sdk.client.fetch<{ token: string }>(`/auth/customer/emailpass${path}`, {
    method: "POST",
    body: { email, password },
  })
  return token
}

/** The logged-in customer, or null. */
export async function getCustomer(): Promise<HttpTypes.StoreCustomer | null> {
  const headers = await getAuthHeaders()
  if (!headers.authorization) {
    return null
  }
  try {
    const { customer } = await sdk.client.fetch<HttpTypes.StoreCustomerResponse>("/store/customers/me", {
      query: { fields: "*addresses" },
      headers,
      cache: "no-store",
    })
    return customer
  } catch {
    return null
  }
}

/** Moves the visitor's guest bag onto their account after login or sign-up. */
async function transferCart() {
  const cartId = await getCartId()
  if (!cartId) {
    return
  }
  try {
    await sdk.store.cart.transferCart(cartId, {}, await getAuthHeaders())
    updateTag(cartTag(cartId))
  } catch {
    // A completed or foreign cart can't be transferred; the customer keeps browsing.
  }
}

function safeNext(value: string): string {
  return value.startsWith("/") && !value.startsWith("//") ? value : "/account"
}

export async function login(_state: FormState, formData: FormData): Promise<FormState> {
  const email = field(formData, "email").toLowerCase()
  const password = String(formData.get("password") ?? "")
  if (!EMAIL.test(email) || !password) {
    return { error: "Enter your email and password.", fields: { email } }
  }
  try {
    await setAuthToken(await emailpass("", email, password))
  } catch (error) {
    return { error: friendly(error, "We couldn't log you in. Please try again."), fields: { email } }
  }
  await transferCart()
  redirect(safeNext(field(formData, "next")))
}

export async function signup(_state: FormState, formData: FormData): Promise<FormState> {
  const email = field(formData, "email").toLowerCase()
  const password = String(formData.get("password") ?? "")
  const firstName = field(formData, "first_name")
  const lastName = field(formData, "last_name")
  const phone = field(formData, "phone").replace(/[\s-]/g, "")
  const fields = { email, first_name: firstName, last_name: lastName, phone }

  if (!firstName || !lastName) return { error: "Enter your first and last name.", fields }
  if (!EMAIL.test(email)) return { error: "Enter a valid email address.", fields }
  if (phone && !NEPAL_MOBILE.test(phone)) return { error: "Enter a 10-digit mobile number starting with 97 or 98.", fields }
  if (password.length < 8) return { error: "Use a password of at least 8 characters.", fields }

  try {
    const registrationToken = await emailpass("/register", email, password)
    await sdk.client.fetch("/store/customers", {
      method: "POST",
      headers: { authorization: `Bearer ${registrationToken}` },
      body: { email, first_name: firstName, last_name: lastName, phone: phone || undefined },
    })
    // The registration token has no customer attached yet; log in for a full one.
    await setAuthToken(await emailpass("", email, password))
  } catch (error) {
    return { error: friendly(error, "We couldn't create your account. Please try again."), fields }
  }
  await transferCart()
  redirect(safeNext(field(formData, "next")))
}

export async function logout(): Promise<void> {
  await removeAuthToken()
  redirect("/")
}

export async function updateProfile(_state: FormState, formData: FormData): Promise<FormState> {
  const firstName = field(formData, "first_name")
  const lastName = field(formData, "last_name")
  const phone = field(formData, "phone").replace(/[\s-]/g, "")
  if (!firstName || !lastName) return { error: "Enter your first and last name." }
  if (phone && !NEPAL_MOBILE.test(phone)) return { error: "Enter a 10-digit mobile number starting with 97 or 98." }
  try {
    await sdk.client.fetch("/store/customers/me", {
      method: "POST",
      headers: await getAuthHeaders(),
      body: { first_name: firstName, last_name: lastName, phone: phone || null },
    })
    return { success: "Saved." }
  } catch (error) {
    return { error: friendly(error, "We couldn't save your details.") }
  }
}

export async function addAddress(_state: FormState, formData: FormData): Promise<FormState> {
  const value = (name: string) => field(formData, name)
  const fields = Object.fromEntries(
    ["first_name", "last_name", "phone", "province", "district", "city", "ward", "address_1", "address_2"].map((name) => [name, value(name)])
  )
  const phone = fields.phone.replace(/[\s-]/g, "")
  const ward = Number.parseInt(fields.ward, 10)

  if (!fields.first_name || !fields.last_name) return { error: "Enter the recipient's name.", fields }
  if (!NEPAL_MOBILE.test(phone)) return { error: "Enter a 10-digit mobile number starting with 97 or 98. Couriers call it.", fields }
  if (!fields.province || !fields.district || !fields.city) return { error: "Choose the province and enter the district and municipality.", fields }
  if (!Number.isInteger(ward) || ward < 1 || ward > 35) return { error: "Ward must be a number from 1 to 35.", fields }
  if (!fields.address_1) return { error: "Enter the street, tole or nearest landmark.", fields }

  try {
    // Field mapping: apps/backend/src/lib/nepal.ts (NEPAL_ADDRESS_MAPPING)
    await sdk.client.fetch("/store/customers/me/addresses", {
      method: "POST",
      headers: await getAuthHeaders(),
      body: {
        first_name: fields.first_name,
        last_name: fields.last_name,
        phone,
        country_code: "np",
        province: fields.province,
        city: fields.city,
        address_1: fields.address_1,
        address_2: fields.address_2 || undefined,
        metadata: { district: fields.district, ward },
      },
    })
  } catch (error) {
    return { error: friendly(error, "We couldn't save that address."), fields }
  }
  redirect("/account/addresses")
}

export async function deleteAddress(addressId: string): Promise<void> {
  await sdk.client.fetch(`/store/customers/me/addresses/${addressId}`, {
    method: "DELETE",
    headers: await getAuthHeaders(),
  })
  redirect("/account/addresses")
}

export async function listOrders(): Promise<HttpTypes.StoreOrder[]> {
  const headers = await getAuthHeaders()
  if (!headers.authorization) {
    return []
  }
  const { orders } = await sdk.client.fetch<HttpTypes.StoreOrderListResponse>("/store/orders", {
    query: { limit: 50, order: "-created_at", fields: "id,display_id,created_at,status,fulfillment_status,payment_status,total,currency_code,*items" },
    headers,
    cache: "no-store",
  })
  return orders
}

export async function getOrder(id: string): Promise<HttpTypes.StoreOrder | null> {
  try {
    const { order } = await sdk.client.fetch<HttpTypes.StoreOrderResponse>(`/store/orders/${id}`, {
      query: { fields: "*items,*shipping_address,*shipping_methods,status,fulfillment_status,payment_status,customer_id,total,item_total,shipping_total,tax_total,discount_total,currency_code,display_id,created_at,email" },
      headers: await getAuthHeaders(),
      cache: "no-store",
    })
    return order
  } catch {
    return null
  }
}
