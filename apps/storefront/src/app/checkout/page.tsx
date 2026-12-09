import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Checkout", robots: { index: false } }

/** Placeholder until Phase 5 (checkout, eSewa, Khalti, COD). */
export default function CheckoutPage() {
  return (
    <div className="page-x flex flex-col items-start gap-6 py-16">
      <h1 className="display text-[56px] md:text-[88px]">Checkout</h1>
      <p className="max-w-xl text-lg">Checkout isn&apos;t open yet. Your bag is saved on this device.</p>
      <Link href="/cart" className="btn btn-outline">
        Back to bag
      </Link>
    </div>
  )
}
