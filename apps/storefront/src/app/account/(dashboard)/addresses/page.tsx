import type { Metadata } from "next"
import { deleteAddress, getCustomer } from "@/lib/data/customer"
import { AddressForm } from "@/modules/account/address-form"

export const metadata: Metadata = { title: "Addresses", robots: { index: false } }

const PROVINCE_NAMES: Record<string, string> = {
  "np-p1": "Koshi",
  "np-p2": "Madhesh",
  "np-p3": "Bagmati",
  "np-p4": "Gandaki",
  "np-p5": "Lumbini",
  "np-p6": "Karnali",
  "np-p7": "Sudurpashchim",
}

export default async function AddressesPage() {
  const customer = await getCustomer()
  const addresses = customer?.addresses ?? []
  return (
    <div className="flex flex-col gap-12">
      <section aria-labelledby="saved" className="flex flex-col gap-4">
        <h2 id="saved" className="label">
          Saved addresses
        </h2>
        {addresses.length === 0 ? (
          <p className="text-stone-600">No saved addresses yet. Add one below and it&apos;s filled in at checkout.</p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {addresses.map((address) => (
              <li key={address.id} className="flex flex-col gap-1 border border-ink bg-paper p-5">
                <strong>
                  {address.first_name} {address.last_name}
                </strong>
                <span>{address.address_1}</span>
                {address.address_2 && <span>{address.address_2}</span>}
                <span>
                  {address.city}, Ward {String(address.metadata?.ward ?? "")}
                </span>
                <span>
                  {String(address.metadata?.district ?? "")}, {PROVINCE_NAMES[address.province ?? ""] ?? address.province}
                </span>
                <span className="text-stone-600">{address.phone}</span>
                <form action={deleteAddress.bind(null, address.id)} className="mt-3">
                  <button type="submit" className="label text-stone-600 underline underline-offset-4 hover:text-ink">
                    Delete
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="new-address" className="flex flex-col gap-4">
        <h2 id="new-address" className="label">
          Add an address
        </h2>
        <AddressForm />
      </section>
    </div>
  )
}
