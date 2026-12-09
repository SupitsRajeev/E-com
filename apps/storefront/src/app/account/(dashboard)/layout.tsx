import Link from "next/link"
import { redirect } from "next/navigation"
import { getCustomer, logout } from "@/lib/data/customer"

const LINKS = [
  { href: "/account", label: "Orders" },
  { href: "/account/addresses", label: "Addresses" },
  { href: "/account/profile", label: "Profile" },
]

export default async function AccountLayout({ children }: LayoutProps<"/account">) {
  const customer = await getCustomer()
  if (!customer) {
    redirect("/account/login")
  }
  return (
    <div className="page-x flex flex-col gap-10 pt-10 lg:pt-16">
      <header className="flex flex-col gap-2">
        <p className="label text-stone-600">Account</p>
        <h1 className="display text-[48px] md:text-[88px]">Hi, {customer.first_name || "there"}</h1>
      </header>
      <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Account">
          <ul className="flex flex-col border-t border-ink">
            {LINKS.map((link) => (
              <li key={link.href} className="border-b border-stone-300">
                <Link href={link.href} className="block py-3 font-semibold hover:underline hover:underline-offset-4">
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="border-b border-stone-300">
              <form action={logout}>
                <button type="submit" className="w-full py-3 text-left text-stone-600 hover:text-ink">
                  Log out
                </button>
              </form>
            </li>
          </ul>
        </nav>
        <div>{children}</div>
      </div>
    </div>
  )
}
