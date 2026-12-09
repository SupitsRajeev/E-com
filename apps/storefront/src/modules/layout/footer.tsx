import Link from "next/link"
import type { SiteSettings } from "@/lib/data/cms"
import { BRAND_NAME } from "./header"

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "Shop all" },
      { href: "/search", label: "Search" },
      { href: "/lookbook", label: "Lookbook" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
      { href: "/policies/shipping", label: "Delivery" },
      { href: "/policies/returns", label: "Returns and exchanges" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/policies/privacy", label: "Privacy" },
      { href: "/policies/terms", label: "Terms" },
    ],
  },
]

export function Footer({ settings }: { settings: SiteSettings | null }) {
  const brand = settings?.brandName || BRAND_NAME
  const year = new Date().getFullYear()
  return (
    <footer className="mt-24 bg-ink text-bone">
      <div className="page-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="flex flex-col gap-4">
          <p className="display text-6xl lg:text-8xl">{brand}</p>
          {settings?.contact?.email && (
            <a href={`mailto:${settings.contact.email}`} className="underline underline-offset-4">
              {settings.contact.email}
            </a>
          )}
          {settings?.contact?.phone && <span>{settings.contact.phone}</span>}
          {settings?.social && settings.social.length > 0 && (
            <ul className="flex flex-wrap gap-4">
              {settings.social.map((item) => (
                <li key={item.url}>
                  <a href={item.url} className="label hover:underline" rel="noopener noreferrer" target="_blank">
                    {item.platform}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title} className="flex flex-col gap-4">
            <h2 className="label text-stone-300">{column.title}</h2>
            <ul className="flex flex-col gap-2">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:underline hover:underline-offset-4">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="page-x label flex flex-wrap justify-between gap-4 border-t border-stone-600 py-6 text-stone-300">
        <span>
          © {year} {settings?.legalName || brand}
        </span>
        {settings?.panNumber && <span>PAN/VAT {settings.panNumber}</span>}
        <span>Prices in NPR, VAT included</span>
      </div>
    </footer>
  )
}
