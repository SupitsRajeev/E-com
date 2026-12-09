import type { Metadata } from "next"
import { listProducts } from "@/lib/data/products"
import { Listing } from "@/modules/shop/listing"

export const metadata: Metadata = {
  title: "Shop all",
  description: "Every piece in the current range: tees, hoodies, jackets, pants and accessories.",
  alternates: { canonical: "/shop" },
}

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const [products, params] = await Promise.all([listProducts(), searchParams])
  return <Listing title="Shop all" products={products} searchParams={params} basePath="/shop" />
}
