"use client"

import type { HttpTypes } from "@medusajs/types"
import { createContext, useContext, useState } from "react"
import { colourOption } from "@/lib/util/product"

type Product = HttpTypes.StoreProduct
export type Selection = Record<string, string>

type SelectionContextValue = {
  selection: Selection
  choose: (optionId: string, value: string) => void
}

const SelectionContext = createContext<SelectionContextValue | null>(null)

/** Picks the first colour (so images and prices make sense) but never a size. */
function initialSelection(product: Product): Selection {
  const selection: Selection = {}
  const colour = colourOption(product)
  if (colour?.values?.[0]) {
    selection[colour.id] = colour.values[0].value
  }
  for (const option of product.options ?? []) {
    if (option.values?.length === 1) {
      selection[option.id] = option.values[0].value
    }
  }
  return selection
}

/** Shares the chosen options between the gallery and the purchase controls. */
export function ProductSelectionProvider({ product, children }: { product: Product; children: React.ReactNode }) {
  const [selection, setSelection] = useState<Selection>(() => initialSelection(product))
  const choose = (optionId: string, value: string) => setSelection((current) => ({ ...current, [optionId]: value }))
  return <SelectionContext.Provider value={{ selection, choose }}>{children}</SelectionContext.Provider>
}

export function useProductSelection(): SelectionContextValue {
  const value = useContext(SelectionContext)
  if (!value) {
    throw new Error("useProductSelection must be used inside ProductSelectionProvider")
  }
  return value
}
