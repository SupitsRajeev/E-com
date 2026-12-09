import type { HttpTypes } from "@medusajs/types"
import Image from "next/image"
import Link from "next/link"
import type { CmsLink, HomepageContent, Lookbook } from "@/lib/data/cms"
import { mediaUrl } from "@/lib/data/cms"
import { ProductGrid } from "../products/product-grid"
import { DropCountdown } from "./drop-countdown"

function CtaLink({ link, variant }: { link?: CmsLink | null; variant: "primary" | "outline" }) {
  if (!link?.href || !link.label) {
    return null
  }
  const className = variant === "primary" ? "btn btn-signal" : "btn btn-outline border-bone text-bone hover:bg-bone hover:text-ink"
  return (
    <Link href={link.href} className={className}>
      {link.label}
    </Link>
  )
}

export function Hero({ hero, brand }: { hero: HomepageContent["hero"]; brand: string }) {
  const image = mediaUrl(hero?.image, "hero")
  const lines = (hero?.headline || brand).split("\n").filter(Boolean)
  return (
    <section aria-label="Campaign" className="relative flex min-h-[calc(100dvh-var(--header-height))] items-end overflow-hidden bg-ink text-bone">
      {image && (
        <Image src={image} alt={hero?.image?.alt ?? ""} fill preload sizes="100vw" className="object-cover opacity-80" />
      )}
      <div className="page-x relative z-10 flex w-full flex-col gap-6 pb-12 pt-24 lg:pb-16">
        {hero?.eyebrow && <p className="label">{hero.eyebrow}</p>}
        <h1 className="display text-[64px] md:text-[120px] lg:text-[184px]">
          {lines.map((line, index) => (
            <span key={index} className="block">
              {line}
            </span>
          ))}
        </h1>
        {hero?.statement && <p className="max-w-xl text-lg">{hero.statement}</p>}
        <div className="flex flex-wrap gap-3">
          {hero?.primaryCta?.href ? (
            <CtaLink link={hero.primaryCta} variant="primary" />
          ) : (
            <Link href="/shop" className="btn btn-signal">
              Shop new arrivals
            </Link>
          )}
          <CtaLink link={hero?.secondaryCta} variant="outline" />
        </div>
      </div>
    </section>
  )
}

export function LatestCollection({
  featured,
  collection,
  count,
}: {
  featured: HomepageContent["featuredCollection"]
  collection: HttpTypes.StoreCollection
  count: number
}) {
  const image = mediaUrl(featured?.image, "large")
  return (
    <section aria-labelledby="latest" className="page-x grid items-end gap-8 py-20 lg:grid-cols-2 lg:gap-16">
      <div className="relative aspect-[3/2] bg-stone-300 lg:aspect-[4/5]">
        {image && <Image src={image} alt={featured?.image?.alt ?? ""} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />}
      </div>
      <div className="flex flex-col items-start gap-5">
        <p className="label text-stone-600">Latest collection · {count} pieces</p>
        <h2 id="latest" className="display text-[64px] md:text-[96px]">
          {collection.title}
        </h2>
        {featured?.description && <p className="max-w-lg text-lg">{featured.description}</p>}
        <Link href={`/collections/${collection.handle}`} className="text-link">
          View collection →
        </Link>
      </div>
    </section>
  )
}

export function NewArrivals({ products }: { products: HttpTypes.StoreProduct[] }) {
  return (
    <section aria-labelledby="new" className="page-x flex flex-col gap-8 py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="new" className="display text-[56px] md:text-[80px]">
          New arrivals
        </h2>
        <Link href="/shop" className="text-link">
          Shop all new →
        </Link>
      </div>
      <ProductGrid products={products} />
    </section>
  )
}

export function Categories({ categories }: { categories: { name: string; handle: string; count: number }[] }) {
  if (categories.length === 0) {
    return null
  }
  return (
    <section aria-labelledby="cats" className="page-x py-16">
      <h2 id="cats" className="label mb-6">
        Shop by category
      </h2>
      <ul className="grid grid-cols-2 gap-3 md:block md:border-t md:border-ink">
        {categories.map((category) => (
          <li key={category.handle} className="md:border-b md:border-ink">
            <Link
              href={`/shop/${category.handle}`}
              className="group flex h-full items-baseline justify-between gap-4 bg-paper p-4 md:bg-transparent md:px-0 md:py-3"
            >
              <span className="display text-[32px] transition-transform duration-[var(--dur-ui)] ease-[var(--ease-out)] md:text-[96px] md:group-hover:translate-x-4">
                {category.name}
              </span>
              <span className="label text-stone-600">{category.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function DropSection({ drop, serverNow }: { drop: NonNullable<HomepageContent["drop"]>; serverNow: number }) {
  if (!drop.enabled || !drop.launchAt) {
    return null
  }
  return (
    <section aria-labelledby="drop" className="bg-ink py-20 text-bone">
      <div className="page-x flex flex-col gap-8">
        {drop.note && <p className="label text-signal">{drop.note}</p>}
        <h2 id="drop" className="display text-[72px] md:text-[160px]">
          {drop.title || "Next drop"}
        </h2>
        <DropCountdown launchAt={drop.launchAt} serverNow={serverNow} />
        <p className="text-stone-300">
          Opens{" "}
          {new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kathmandu" }).format(new Date(drop.launchAt))}{" "}
          Nepal time.
        </p>
        {drop.collectionHandle && (
          <Link href={`/collections/${drop.collectionHandle}`} className="text-link text-bone">
            Preview the drop →
          </Link>
        )}
      </div>
    </section>
  )
}

export function LookbookTeaser({ lookbook }: { lookbook: Lookbook }) {
  const look = lookbook.looks?.[0]
  const image = mediaUrl(look?.image, "hero")
  if (!look || !image) {
    return null
  }
  return (
    <section aria-labelledby="lookbook" className="page-x py-16">
      <div className="relative aspect-[3/2] overflow-hidden bg-stone-300">
        <Image src={image} alt={look.image.alt ?? ""} fill sizes="100vw" className="object-cover" />
      </div>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          {lookbook.season && <p className="label text-stone-600">{lookbook.season}</p>}
          <h2 id="lookbook" className="display text-[56px] md:text-[80px]">
            {lookbook.title}
          </h2>
        </div>
        <Link href={`/lookbook/${lookbook.slug}`} className="text-link">
          Open the lookbook →
        </Link>
      </div>
    </section>
  )
}

export function Story({ story }: { story: HomepageContent["brandStory"] }) {
  if (!story?.text) {
    return null
  }
  return (
    <section aria-labelledby="story" className="page-x grid gap-6 border-t border-ink py-20 lg:grid-cols-[1fr_2fr]">
      <h2 id="story" className="label">
        Our story
      </h2>
      <div className="flex flex-col items-start gap-6">
        <p className="text-2xl leading-snug md:text-4xl">{story.text}</p>
        {story.link?.href && (
          <Link href={story.link.href} className="text-link">
            {story.link.label || "Read more"} →
          </Link>
        )}
      </div>
    </section>
  )
}
