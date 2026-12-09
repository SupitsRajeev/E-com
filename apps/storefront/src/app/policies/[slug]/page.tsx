import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getPolicy } from "@/lib/data/cms"
import { RichText } from "@/modules/content/rich-text"

export async function generateMetadata({ params }: PageProps<"/policies/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const policy = await getPolicy(slug)
  if (!policy) {
    return {}
  }
  return {
    title: policy.seo?.title || policy.title,
    description: policy.seo?.description || policy.summary || undefined,
    alternates: { canonical: `/policies/${slug}` },
  }
}

export default async function PolicyPage({ params }: PageProps<"/policies/[slug]">) {
  const { slug } = await params
  const policy = await getPolicy(slug)
  if (!policy) {
    notFound()
  }
  const updated = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Asia/Kathmandu" }).format(new Date(policy.effectiveDate))
  return (
    <article className="page-x flex flex-col gap-8 pt-10 lg:pt-16">
      <header className="flex flex-col gap-4">
        <p className="label text-stone-600">Policy · Last updated {updated}</p>
        <h1 className="display text-[56px] md:text-[104px]">{policy.title}</h1>
        {policy.summary && <p className="max-w-[720px] border-l-2 border-signal pl-4 text-lg">{policy.summary}</p>}
      </header>
      <RichText value={policy.content} className="max-w-[720px]" />
    </article>
  )
}
