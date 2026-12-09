import Link from "next/link"
import { listCategories } from "@/lib/data/categories"
import { HeaderActions, MobileMenu } from "./header-client"

export const BRAND_NAME = process.env.NEXT_PUBLIC_BRAND_NAME || "HIMAL—00"

export async function Header({ brand = BRAND_NAME }: { brand?: string }) {
  const categories = await listCategories().catch(() => [])
  const links = [
    { href: "/shop", label: "Shop all" },
    ...categories.slice(0, 5).map((category) => ({ href: `/shop/${category.handle}`, label: category.name })),
    { href: "/lookbook", label: "Lookbook" },
  ]
  const mobileLinks = [...links, { href: "/account", label: "Account" }]

  return (
    <header className="sticky top-0 z-40 border-b border-ink bg-bone">
      <div className="page-x flex h-[var(--header-height)] items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <MobileMenu links={mobileLinks} />
          <Link href="/" className="display text-[28px] leading-none lg:text-[32px]" aria-label={`${brand} home`}>
            {brand}
          </Link>
        </div>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="label hover:underline hover:underline-offset-4">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <HeaderActions />
      </div>
    </header>
  )
}
