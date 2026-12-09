import type { Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"
import { getPage, mediaUrl } from "@/lib/data/cms"
import { RichText } from "@/modules/content/rich-text"

export async function generateMetadata({ params }: PageProps<"/pages/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const page = await getPage(slug)
  if (!page) {
    return {}
  }
  return {
    title: page.seo?.title || page.title,
    description: page.seo?.description || undefined,
    alternates: { canonical: `/pages/${slug}` },
  }
}

export default async function ContentPage({ params }: PageProps<"/pages/[slug]">) {
  const { slug } = await params
  const page = await getPage(slug)
  if (!page) {
    notFound()
  }
  const hero = mediaUrl(page.heroImage, "hero")
  return (
    <article className="flex flex-col gap-10 pb-10">
      {hero && (
        <div className="relative aspect-[3/2] max-h-[70vh] w-full bg-stone-300 md:aspect-[21/9]">
          <Image src={hero} alt={page.heroImage?.alt ?? ""} fill preload sizes="100vw" className="object-cover" />
        </div>
      )}
      <div className="page-x flex flex-col gap-8 pt-6">
        <h1 className="display text-[56px] md:text-[104px]">{page.title}</h1>
        <RichText value={page.content} className="max-w-[720px]" />
      </div>
    </article>
  )
}
