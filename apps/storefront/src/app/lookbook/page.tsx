import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { redirect } from "next/navigation"
import { listLookbooks, mediaUrl } from "@/lib/data/cms"

export const metadata: Metadata = { title: "Lookbook", alternates: { canonical: "/lookbook" } }

/** All lookbooks. With exactly one, go straight to it. */
export default async function LookbooksPage() {
  const lookbooks = await listLookbooks()
  if (lookbooks.length === 1) {
    redirect(`/lookbook/${lookbooks[0].slug}`)
  }
  return (
    <div className="page-x flex flex-col gap-10 pt-10 lg:pt-16">
      <h1 className="display text-[56px] md:text-[104px]">Lookbook</h1>
      {lookbooks.length === 0 ? (
        <p className="text-lg">The first lookbook is being shot. Check back soon.</p>
      ) : (
        <ul className="grid gap-10 md:grid-cols-2">
          {lookbooks.map((lookbook, index) => {
            const cover = mediaUrl(lookbook.looks?.[0]?.image, "large")
            return (
              <li key={lookbook.id}>
                <Link href={`/lookbook/${lookbook.slug}`} className="group flex flex-col gap-3">
                  <div className="relative aspect-[3/2] overflow-hidden bg-stone-300">
                    {cover && (
                      <Image
                        src={cover}
                        alt=""
                        fill
                        preload={index < 2}
                        sizes="(min-width: 768px) 50vw, 100vw"
                        className="object-cover transition-transform duration-[var(--dur-reveal)] ease-[var(--ease-out)] group-hover:scale-[1.03]"
                      />
                    )}
                  </div>
                  {lookbook.season && <span className="label text-stone-600">{lookbook.season}</span>}
                  <span className="display text-5xl">{lookbook.title}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
