"use client"

import type { HttpTypes } from "@medusajs/types"
import { createContext, useCallback, useContext, useMemo, useState } from "react"

type CartContextValue = {
  cart: HttpTypes.StoreCart | null
  itemCount: number
  isOpen: boolean
  open: () => void
  close: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

/**
 * Holds the drawer's open state. The cart itself is fetched on the server
 * and passed in; server actions refresh it after every change.
 */
export function CartProvider({ cart, children }: { cart: HttpTypes.StoreCart | null; children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const open = useCallback(() => setIsOpen(true), [])
  const close = useCallback(() => setIsOpen(false), [])
  const itemCount = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0

  const value = useMemo(() => ({ cart, itemCount, isOpen, open, close }), [cart, itemCount, isOpen, open, close])
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const value = useContext(CartContext)
  if (!value) {
    throw new Error("useCart must be used inside CartProvider")
  }
  return value
}
