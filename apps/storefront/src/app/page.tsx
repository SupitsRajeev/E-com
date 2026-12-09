import { listCategories } from "@/lib/data/categories"
import { getHomepage, getSiteSettings } from "@/lib/data/cms"
import { getCollectionByHandle } from "@/lib/data/collections"
import { listNewArrivals, listProducts } from "@/lib/data/products"
import { BRAND_NAME } from "@/modules/layout/header"
import { Categories, DropSection, Hero, LatestCollection, LookbookTeaser, NewArrivals, Story } from "@/modules/home/sections"

export const revalidate = 60

export default async function HomePage() {
  const [content, settings, newArrivals, categories, allProducts] = await Promise.all([
    getHomepage(),
    getSiteSettings(),
    listNewArrivals(8),
    listCategories().catch(() => []),
    listProducts(),
  ])

  const featuredHandle = content?.featuredCollection?.collectionHandle
  const featuredCollection = featuredHandle ? await getCollectionByHandle(featuredHandle) : undefined
  const featuredCount = featuredCollection
    ? allProducts.filter((product) => product.collection?.id === featuredCollection.id).length
    : 0

  const categoryCounts = categories
    .map((category) => ({
      name: category.name,
      handle: category.handle,
      count: allProducts.filter((product) => product.categories?.some((candidate) => candidate.id === category.id)).length,
    }))
    .filter((category) => category.count > 0)

  // Captured once per render so the countdown uses server time, not the visitor's clock.
  // eslint-disable-next-line react-hooks/purity
  const serverNow = Date.now()

  return (
    <>
      <Hero hero={content?.hero} brand={settings?.brandName || BRAND_NAME} />
      {featuredCollection && <LatestCollection featured={content?.featuredCollection} collection={featuredCollection} count={featuredCount} />}
      {newArrivals.length > 0 && <NewArrivals products={newArrivals} />}
      <Categories categories={categoryCounts} />
      {content?.drop && <DropSection drop={content.drop} serverNow={serverNow} />}
      {content?.featuredLookbook && typeof content.featuredLookbook === "object" && <LookbookTeaser lookbook={content.featuredLookbook} />}
      <Story story={content?.brandStory} />
    </>
  )
}
