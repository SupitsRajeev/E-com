"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { useCart } from "../cart/cart-context"

export function HeaderActions() {
  const { itemCount, open } = useCart()
  return (
    <div className="flex items-center gap-5">
      <Link href="/search" className="label hover:underline hover:underline-offset-4">
        Search
      </Link>
      <Link href="/account" className="label hidden hover:underline hover:underline-offset-4 md:inline">
        Account
      </Link>
      <button
        type="button"
        onClick={open}
        className="label flex items-center gap-2 hover:underline hover:underline-offset-4"
        aria-label={`Bag, ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
      >
        Bag
        <span className="inline-flex h-6 min-w-6 items-center justify-center bg-ink px-1 text-bone" aria-hidden="true">
          {itemCount}
        </span>
      </button>
    </div>
  )
}

export function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const closeButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) {
      return
    }
    closeButton.current?.focus()
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setIsOpen(false)
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [isOpen])

  return (
    <div className="lg:hidden">
      <button type="button" className="label" onClick={() => setIsOpen(true)} aria-expanded={isOpen} aria-controls="mobile-menu">
        Menu
      </button>
      {isOpen && (
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 flex flex-col bg-bone">
          <div className="page-x flex h-[var(--header-height)] items-center justify-between border-b border-ink">
            <span className="label">Menu</span>
            <button ref={closeButton} type="button" className="label" onClick={() => setIsOpen(false)}>
              Close
            </button>
          </div>
          <nav aria-label="Mobile" className="page-x flex-1 overflow-y-auto py-6">
            <ul className="flex flex-col">
              {links.map((link) => (
                <li key={link.href} className="border-b border-stone-300">
                  <Link href={link.href} className="display block py-4 text-[44px]" onClick={() => setIsOpen(false)}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}
    </div>
  )
}
