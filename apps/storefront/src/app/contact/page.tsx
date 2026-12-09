import type { Metadata } from "next"
import { getPage, getSiteSettings } from "@/lib/data/cms"
import { RichText } from "@/modules/content/rich-text"

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } }

/** Contact details from Site settings, plus optional text from a CMS page with slug "contact". */
export default async function ContactPage() {
  const [settings, page] = await Promise.all([getSiteSettings(), getPage("contact")])
  const contact = settings?.contact
  const whatsapp = contact?.whatsapp?.replace(/[^\d]/g, "")
  const rows = [
    contact?.email && { label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    contact?.phone && { label: "Phone", value: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}` },
    whatsapp && { label: "WhatsApp", value: contact!.whatsapp!, href: `https://wa.me/${whatsapp}` },
    contact?.hours && { label: "Hours", value: contact.hours },
    contact?.address && { label: "Address", value: contact.address },
  ].filter(Boolean) as { label: string; value: string; href?: string }[]

  return (
    <div className="page-x flex flex-col gap-10 pt-10 lg:pt-16">
      <h1 className="display text-[56px] md:text-[104px]">Contact</h1>
      <div className="grid gap-12 lg:grid-cols-2">
        {rows.length > 0 ? (
          <dl className="flex flex-col border-t border-ink">
            {rows.map((row) => (
              <div key={row.label} className="flex flex-col gap-1 border-b border-stone-300 py-5 md:flex-row md:gap-8">
                <dt className="label w-32 shrink-0 pt-1 text-stone-600">{row.label}</dt>
                <dd className="whitespace-pre-line text-lg">
                  {row.href ? (
                    <a href={row.href} className="underline underline-offset-4" {...(row.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                      {row.value}
                    </a>
                  ) : (
                    row.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-lg">Contact details will be published here soon.</p>
        )}
        {page && <RichText value={page.content} />}
      </div>
    </div>
  )
}
