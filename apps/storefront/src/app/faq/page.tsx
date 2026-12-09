import type { Metadata } from "next"
import Link from "next/link"
import { listFaqs } from "@/lib/data/cms"
import { RichText, richTextToPlain } from "@/modules/content/rich-text"

export const metadata: Metadata = {
  title: "FAQ",
  description: "Orders, payment, delivery, returns, sizing and pre-orders.",
  alternates: { canonical: "/faq" },
}

const CATEGORIES = [
  { value: "orders", label: "Orders and payment" },
  { value: "delivery", label: "Delivery" },
  { value: "returns", label: "Returns and exchanges" },
  { value: "sizing", label: "Sizing and care" },
  { value: "preorders", label: "Pre-orders and drops" },
]

export default async function FaqPage() {
  const faqs = await listFaqs()
  const groups = CATEGORIES.map((category) => ({ ...category, items: faqs.filter((faq) => faq.category === category.value) })).filter(
    (group) => group.items.length > 0
  )
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: richTextToPlain(faq.answer) },
    })),
  }

  return (
    <div className="page-x flex flex-col gap-10 pt-10 lg:pt-16">
      {faqs.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      )}
      <h1 className="display text-[56px] md:text-[104px]">FAQ</h1>
      {groups.length === 0 ? (
        <p className="text-lg">
          Answers are on their way. Until then,{" "}
          <Link href="/contact" className="underline underline-offset-4">
            contact us
          </Link>
          .
        </p>
      ) : (
        <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
          <nav aria-label="FAQ topics" className="lg:sticky lg:top-[calc(var(--header-height)+24px)] lg:self-start">
            <ul className="flex flex-wrap gap-x-5 gap-y-2 lg:flex-col">
              {groups.map((group) => (
                <li key={group.value}>
                  <a href={`#${group.value}`} className="label hover:underline hover:underline-offset-4">
                    {group.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-col gap-12">
            {groups.map((group) => (
              <section key={group.value} id={group.value} aria-labelledby={`${group.value}-title`} className="scroll-mt-28">
                <h2 id={`${group.value}-title`} className="label mb-4">
                  {group.label}
                </h2>
                <div className="border-t border-ink">
                  {group.items.map((faq) => (
                    <details key={faq.id} className="group border-b border-stone-300">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                        {faq.question}
                        <span aria-hidden="true" className="text-xl group-open:rotate-45 transition-transform duration-[var(--dur-ui)]">
                          +
                        </span>
                      </summary>
                      <RichText value={faq.answer} className="pb-6" />
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
