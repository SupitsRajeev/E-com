import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getLookbook, mediaUrl } from "@/lib/data/cms"
import { getProductsByHandles } from "@/lib/data/products"
import { formatPrice } from "@/lib/util/money"
import { getProductPrice, isSoldOut } from "@/lib/util/product"
import { Look, type LookData } from "@/modules/lookbook/look"

export async function generateMetadata({ params }: PageProps<"/lookbook/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const lookbook = await getLookbook(slug)
  return lookbook ? { title: `${lookbook.title} lookbook`, description: lookbook.intro ?? undefined, alternates: { canonical: `/lookbook/${slug}` } } : {}
}

export default async function LookbookPage({ params }: PageProps<"/lookbook/[slug]">) {
  const { slug } = await params
  const lookbook = await getLookbook(slug)
  if (!lookbook) {
    notFound()
  }
  const looks = lookbook.looks ?? []
  const handles = [...new Set(looks.flatMap((look) => (look.hotspots ?? []).map((spot) => spot.productHandle)))]
  const products = await getProductsByHandles(handles)
  const byHandle = new Map(products.map((product) => [product.handle, product]))

  const data = looks.flatMap((look, index): LookData[] => {
      const url = mediaUrl(look.image, "hero")
      if (!url) {
        return []
      }
      return [{
        image: { url, alt: look.image.alt ?? "", width: look.image.width ?? 1800, height: look.image.height ?? 1200 },
        caption: look.caption,
        index: index + 1,
        total: looks.length,
        hotspots: (look.hotspots ?? []).flatMap((spot, spotIndex) => {
          const product = byHandle.get(spot.productHandle)
          if (!product) {
            // Hotspots for unpublished or deleted products are hidden, not broken.
            return []
          }
          const price = getProductPrice(product)
          return [
            {
              id: spot.id ?? `${index}-${spotIndex}`,
              x: spot.x,
              y: spot.y,
              product: {
                handle: product.handle,
                title: product.title,
                price: price ? formatPrice(price.amount, price.currencyCode) : "",
                thumbnail: product.thumbnail,
                soldOut: isSoldOut(product),
              },
            },
          ]
        }),
      }]
    })

  return (
    <div className="page-x flex flex-col gap-16 pt-10 lg:pt-16">
      <header className="flex flex-col gap-4">
        {lookbook.season && <p className="label text-stone-600">Lookbook · {lookbook.season}</p>}
        <h1 className="display text-[64px] md:text-[136px]">{lookbook.title}</h1>
        {lookbook.intro && <p className="max-w-2xl text-lg">{lookbook.intro}</p>}
      </header>
      {data.map((look, index) => (
        <Look key={look.index} look={look} preload={index === 0} />
      ))}
    </div>
  )
}
