import "server-only"
import { CMS_URL } from "../config"

/**
 * Editorial content from Payload CMS. Every call fails soft: if the CMS is
 * down or empty, pages render their commerce content with fallbacks instead
 * of erroring. Tags match apps/cms/src/lib/revalidate.ts.
 */

export type Media = {
  id: number | string
  url?: string | null
  alt?: string | null
  width?: number | null
  height?: number | null
  sizes?: Partial<Record<"thumb" | "card" | "large" | "hero", { url?: string | null; width?: number | null; height?: number | null }>>
}

export type CmsLink = { label?: string | null; href?: string | null }

export type HomepageContent = {
  hero?: {
    eyebrow?: string | null
    headline?: string | null
    statement?: string | null
    image?: Media | null
    video?: Media | null
    primaryCta?: CmsLink | null
    secondaryCta?: CmsLink | null
  }
  featuredCollection?: {
    collectionHandle?: string | null
    description?: string | null
    image?: Media | null
    secondaryImage?: Media | null
  }
  drop?: {
    enabled?: boolean | null
    title?: string | null
    note?: string | null
    launchAt?: string | null
    collectionHandle?: string | null
  }
  editorial?: { line?: string | null; images?: Media[] | null }
  brandStory?: { text?: string | null; link?: CmsLink | null }
  featuredLookbook?: Lookbook | null
  intro?: { enabled?: boolean | null; headline?: string | null; images?: Media[] | null; statement?: string | null }
}

export type Lookbook = {
  id: number | string
  title: string
  slug: string
  season?: string | null
  intro?: string | null
  looks?: {
    id?: string
    image: Media
    caption?: string | null
    hotspots?: { id?: string; productHandle: string; x: number; y: number }[] | null
  }[]
}

export type AnnouncementBar = {
  enabled?: boolean | null
  messages?: { id?: string; text: string; href?: string | null; startsAt?: string | null; endsAt?: string | null }[] | null
}

export type SiteSettings = {
  brandName?: string | null
  legalName?: string | null
  panNumber?: string | null
  contact?: { email?: string | null; phone?: string | null; whatsapp?: string | null; address?: string | null; hours?: string | null }
  social?: { platform: string; url: string }[] | null
  seo?: { defaultTitle?: string | null; titleTemplate?: string | null; defaultDescription?: string | null; defaultImage?: Media | null }
}

const CMS_REVALIDATE = 300

async function cmsFetch<T>(path: string, tags: string[]): Promise<T | null> {
  try {
    const response = await fetch(`${CMS_URL}/api${path}`, {
      next: { tags, revalidate: CMS_REVALIDATE },
      cache: "force-cache",
      signal: AbortSignal.timeout(4000),
    })
    if (!response.ok) {
      return null
    }
    return (await response.json()) as T
  } catch {
    return null
  }
}

export async function getHomepage(): Promise<HomepageContent | null> {
  return cmsFetch<HomepageContent>("/globals/homepage?depth=2", ["homepage", "lookbooks"])
}

export async function getAnnouncementBar(): Promise<AnnouncementBar | null> {
  return cmsFetch<AnnouncementBar>("/globals/announcement-bar", ["announcement"])
}

export async function getSiteSettings(): Promise<SiteSettings | null> {
  return cmsFetch<SiteSettings>("/globals/site-settings?depth=1", ["site-settings"])
}

export async function getLookbook(slug: string): Promise<Lookbook | null> {
  const result = await cmsFetch<{ docs: Lookbook[] }>(
    `/lookbooks?where[slug][equals]=${encodeURIComponent(slug)}&limit=1&depth=1`,
    ["lookbooks", `lookbook:${slug}`]
  )
  return result?.docs[0] ?? null
}

export async function listLookbooks(): Promise<Lookbook[]> {
  const result = await cmsFetch<{ docs: Lookbook[] }>("/lookbooks?limit=20&depth=1&sort=-createdAt", ["lookbooks"])
  return result?.docs ?? []
}

/** Absolute URL for a CMS image, preferring a resized variant. */
export function mediaUrl(media: Media | null | undefined, size?: keyof NonNullable<Media["sizes"]>): string | undefined {
  if (!media) {
    return undefined
  }
  const url = (size && media.sizes?.[size]?.url) || media.url
  if (!url) {
    return undefined
  }
  return url.startsWith("http") ? url : `${CMS_URL}${url}`
}

/** Payload's Lexical rich text, as stored. Rendered by modules/content/rich-text. */
export type RichTextNode = {
  type: string
  children?: RichTextNode[]
  text?: string
  format?: number | string
  tag?: string
  listType?: "bullet" | "number" | "check"
  checked?: boolean
  url?: string
  fields?: { url?: string; newTab?: boolean; linkType?: string; doc?: { value?: { slug?: string } } }
  value?: Media | number | string
  [key: string]: unknown
}
export type RichText = { root: RichTextNode } | null

type Seo = { title?: string | null; description?: string | null; image?: Media | null }

export type ContentPage = { id: number | string; title: string; slug: string; heroImage?: Media | null; content: RichText; seo?: Seo | null; updatedAt?: string }
export type Policy = { id: number | string; title: string; slug: string; effectiveDate: string; summary?: string | null; content: RichText; seo?: Seo | null }
export type Faq = { id: number | string; question: string; answer: RichText; category: string; order?: number | null }

async function findOne<T>(collection: string, slug: string, tags: string[]): Promise<T | null> {
  const result = await cmsFetch<{ docs: T[] }>(
    `/${collection}?where[slug][equals]=${encodeURIComponent(slug)}&limit=1&depth=1`,
    tags
  )
  return result?.docs[0] ?? null
}

export async function getPage(slug: string): Promise<ContentPage | null> {
  return findOne<ContentPage>("pages", slug, ["pages", `page:${slug}`])
}

export async function getPolicy(slug: string): Promise<Policy | null> {
  return findOne<Policy>("policies", slug, ["policies", `policy:${slug}`])
}

export async function listFaqs(): Promise<Faq[]> {
  const result = await cmsFetch<{ docs: Faq[] }>("/faqs?limit=200&sort=order&depth=1", ["faqs"])
  return result?.docs ?? []
}
