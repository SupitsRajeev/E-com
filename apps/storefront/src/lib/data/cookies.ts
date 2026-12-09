import "server-only"
import { cookies } from "next/headers"

const CART_COOKIE = "_sc_cart_id"
const THIRTY_DAYS = 60 * 60 * 24 * 30

export async function getCartId(): Promise<string | undefined> {
  return (await cookies()).get(CART_COOKIE)?.value
}

export async function setCartId(cartId: string): Promise<void> {
  ;(await cookies()).set(CART_COOKIE, cartId, {
    maxAge: THIRTY_DAYS,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  })
}

export async function removeCartId(): Promise<void> {
  ;(await cookies()).delete(CART_COOKIE)
}

/** Cache tag for one cart, so a change refreshes only that visitor's cart. */
export function cartTag(cartId: string): string {
  return `cart-${cartId}`
}

const AUTH_COOKIE = "_sc_jwt"
const ONE_DAY = 60 * 60 * 24

/** Customer JWT, kept in an httpOnly cookie and sent to Medusa per request. */
export async function getAuthHeaders(): Promise<Record<string, string>> {
  const token = (await cookies()).get(AUTH_COOKIE)?.value
  return token ? { authorization: `Bearer ${token}` } : {}
}

export async function setAuthToken(token: string): Promise<void> {
  ;(await cookies()).set(AUTH_COOKIE, token, {
    // Matches Medusa's default JWT lifetime (http.jwtExpiresIn = 1d).
    maxAge: ONE_DAY,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  })
}

export async function removeAuthToken(): Promise<void> {
  ;(await cookies()).delete(AUTH_COOKIE)
}
