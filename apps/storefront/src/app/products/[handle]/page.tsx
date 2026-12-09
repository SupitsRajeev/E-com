import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getProductByHandle, getProductDetails, listRelatedProducts } from "@/lib/data/products"
import { getProductPrice, isPreorder, isSoldOut, dispatchEstimate } from "@/lib/util/product"
import { ProductActions } from "@/modules/products/product-actions"
import { ProductSelectionProvider } from "@/modules/products/product-selection"
import { SelectedGallery } from "@/modules/products/selected-gallery"
import { ProductGrid } from "@/modules/products/product-grid"
import { ProductInfo } from "@/modules/products/product-info"
import { RecentlyViewed } from "@/modules/products/recently-viewed"

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"

export async function generateMetadata({ params }: PageProps<"/products/[handle]">): Promise<Metadata> {
  const { handle } = await params
  const product = await getProductByHandle(handle)
  if (!product) {
    return {}
  }
  const description = product.subtitle || product.description?.slice(0, 155) || undefined
  return {
    title: product.title,
    description,
    alternates: { canonical: `/products/${handle}` },
    openGraph: { title: product.title, description, images: product.thumbnail ? [product.thumbnail] : [] },
  }
}

function productJsonLd(product: NonNullable<Awaited<ReturnType<typeof getProductByHandle>>>) {
  const price = getProductPrice(product)
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description ?? undefined,
    image: (product.images ?? []).map((image) => image.url),
    sku: product.variants?.[0]?.sku ?? undefined,
    offers: price && {
      "@type": "Offer",
      url: `${BASE_URL}/products/${product.handle}`,
      priceCurrency: price.currencyCode.toUpperCase(),
      price: price.amount,
      availability: isSoldOut(product)
        ? "https://schema.org/OutOfStock"
        : isPreorder(product)
          ? "https://schema.org/PreOrder"
          : "https://schema.org/InStock",
    },
  }
}

export default async function ProductPage({ params }: PageProps<"/products/[handle]">) {
  const { handle } = await params
  const product = await getProductByHandle(handle)
  if (!product) {
    notFound()
  }
  const [details, related] = await Promise.all([getProductDetails(product.id), listRelatedProducts(product)])
  const category = product.categories?.[0]
  const preorder = isPreorder(product)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd(product)).replace(/</g, "\\u003c") }}
      />
      <div className="page-x pt-6">
        <nav aria-label="Breadcrumb" className="label mb-6 text-stone-600">
          <ol className="flex flex-wrap gap-2">
            <li>
              <Link href="/shop" className="hover:text-ink">
                Shop
              </Link>{" "}
              /
            </li>
            {category && (
              <li>
                <Link href={`/shop/${category.handle}`} className="hover:text-ink">
                  {category.name}
                </Link>{" "}
                /
              </li>
            )}
            <li aria-current="page" className="text-ink">
              {product.title}
            </li>
          </ol>
        </nav>

        <ProductSelectionProvider product={product}>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <div className="-mx-[var(--page-margin)] md:mx-0">
            <SelectedGallery product={product} />
          </div>
          <div className="flex flex-col gap-6 lg:sticky lg:top-[calc(var(--header-height)+24px)] lg:self-start">
            {preorder && (
              <p className="label self-start bg-signal px-2 py-1">
                Pre-order{dispatchEstimate(product) ? ` · ships ${dispatchEstimate(product)}` : ""}
              </p>
            )}
            <h1 className="display text-[44px] md:text-[56px]">{product.title}</h1>
            {product.subtitle && <p className="-mt-3 text-stone-600">{product.subtitle}</p>}
            <ProductActions product={product} />
            <ProductInfo product={product} details={details} />
          </div>
        </div>
        </ProductSelectionProvider>

        {related.length > 0 && (
          <section aria-labelledby="related" className="mt-24 flex flex-col gap-8">
            <h2 id="related" className="display text-5xl">
              Wear it with
            </h2>
            <ProductGrid products={related} />
          </section>
        )}
        <RecentlyViewed handle={product.handle} />
      </div>
    </>
  )
}
