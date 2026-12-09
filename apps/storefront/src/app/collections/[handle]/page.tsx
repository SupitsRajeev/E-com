import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getCollectionByHandle } from "@/lib/data/collections"
import { listProducts } from "@/lib/data/products"
import { Listing } from "@/modules/shop/listing"

export async function generateMetadata({ params }: PageProps<"/collections/[handle]">): Promise<Metadata> {
  const { handle } = await params
  const collection = await getCollectionByHandle(handle)
  return collection ? { title: collection.title, alternates: { canonical: `/collections/${handle}` } } : {}
}

export default async function CollectionPage({ params, searchParams }: PageProps<"/collections/[handle]">) {
  const { handle } = await params
  const collection = await getCollectionByHandle(handle)
  if (!collection) {
    notFound()
  }
  const [products, query] = await Promise.all([listProducts({ collection_id: [collection.id] }), searchParams])
  const description = typeof collection.metadata?.description === "string" ? collection.metadata.description : undefined
  return (
    <Listing
      eyebrow="Collection"
      title={collection.title}
      description={description}
      products={products}
      searchParams={query}
      basePath={`/collections/${handle}`}
    />
  )
}
