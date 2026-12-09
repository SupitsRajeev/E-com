import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getCategoryByHandle, listCategories } from "@/lib/data/categories"
import { listProducts } from "@/lib/data/products"
import { Listing } from "@/modules/shop/listing"

export async function generateStaticParams() {
  const categories = await listCategories().catch(() => [])
  return categories.map((category) => ({ category: category.handle }))
}

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  const { category: handle } = await params
  const category = await getCategoryByHandle(handle)
  if (!category) {
    return {}
  }
  return {
    title: category.name,
    description: category.description || `Shop ${category.name.toLowerCase()}.`,
    alternates: { canonical: `/shop/${handle}` },
  }
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/shop/[category]">) {
  const { category: handle } = await params
  const category = await getCategoryByHandle(handle)
  if (!category) {
    notFound()
  }
  const [products, query] = await Promise.all([listProducts({ category_id: [category.id] }), searchParams])
  return (
    <Listing
      eyebrow="Shop"
      title={category.name}
      description={category.description}
      products={products}
      searchParams={query}
      basePath={`/shop/${handle}`}
    />
  )
}
