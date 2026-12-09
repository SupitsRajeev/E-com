/**
 * Development only: creates a small placeholder catalogue so the storefront
 * has something to show before the real products are entered. Product
 * names, prices and stock are invented examples, not business data.
 *
 *   pnpm exec medusa exec ./src/scripts/seed-dev-catalogue.ts
 *
 * Safe to run twice: products whose handle already exists are skipped.
 * Refuses to run when NODE_ENV is production.
 */
import { deflateSync } from "node:zlib"
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError, PriceListStatus } from "@medusajs/framework/utils"
import {
  batchImageVariantsWorkflow,
  createCollectionsWorkflow,
  createInventoryLevelsWorkflow,
  createPriceListsWorkflow,
  createProductsWorkflow,
  uploadFilesWorkflow,
} from "@medusajs/medusa/core-flows"

type Seed = {
  title: string
  handle: string
  category: string
  price: number
  salePrice?: number
  colours: { name: string; rgb: [number, number, number] }[]
  sizes: string[]
  stock: number
  lowStockSize?: string
  soldOut?: boolean
  preorder?: string
  description: string
}

const COLLECTION = { title: "Winter 00", handle: "winter-00" }

const CATALOGUE: Seed[] = [
  {
    title: "Heavyweight Zip Hoodie",
    handle: "heavyweight-zip-hoodie",
    category: "hoodies",
    price: 6500,
    colours: [
      { name: "Black", rgb: [24, 24, 24] },
      { name: "Olive", rgb: [91, 94, 58] },
      { name: "Bone", rgb: [226, 220, 205] },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    stock: 12,
    lowStockSize: "M",
    description: "Placeholder product for development. Boxy zip hoodie in brushed-back fleece.",
  },
  {
    title: "Heavyweight Tee",
    handle: "heavyweight-tee",
    category: "t-shirts",
    price: 2200,
    colours: [
      { name: "Black", rgb: [24, 24, 24] },
      { name: "Bone", rgb: [226, 220, 205] },
    ],
    sizes: ["S", "M", "L", "XL"],
    stock: 30,
    description: "Placeholder product for development. Dense jersey, dropped shoulder, boxy cut.",
  },
  {
    title: "Puffer Jacket",
    handle: "puffer-jacket",
    category: "jackets",
    price: 12500,
    colours: [{ name: "Ink", rgb: [27, 29, 34] }],
    sizes: ["S", "M", "L", "XL"],
    stock: 0,
    preorder: "late January",
    description: "Placeholder product for development. Pre-order example with a dispatch estimate.",
  },
  {
    title: "Cargo Pant",
    handle: "cargo-pant",
    category: "pants",
    price: 5200,
    colours: [{ name: "Stone", rgb: [165, 159, 146] }],
    sizes: ["28", "30", "32", "34", "36"],
    stock: 0,
    soldOut: true,
    description: "Placeholder product for development. Sold-out example.",
  },
  {
    title: "Ripstop Overshirt",
    handle: "ripstop-overshirt",
    category: "jackets",
    price: 7800,
    salePrice: 5460,
    colours: [
      { name: "Olive", rgb: [91, 94, 58] },
      { name: "Navy", rgb: [29, 39, 64] },
    ],
    sizes: ["S", "M", "L", "XL"],
    stock: 8,
    description: "Placeholder product for development. Sale price example (30% off).",
  },
  {
    title: "Long Sleeve Tee",
    handle: "long-sleeve-tee",
    category: "t-shirts",
    price: 2800,
    colours: [
      { name: "White", rgb: [245, 245, 243] },
      { name: "Black", rgb: [24, 24, 24] },
    ],
    sizes: ["S", "M", "L", "XL"],
    stock: 20,
    description: "Placeholder product for development.",
  },
  {
    title: "Wool Beanie",
    handle: "wool-beanie",
    category: "accessories",
    price: 1500,
    colours: [
      { name: "Olive", rgb: [91, 94, 58] },
      { name: "Black", rgb: [24, 24, 24] },
    ],
    sizes: ["One size"],
    stock: 40,
    description: "Placeholder product for development.",
  },
  {
    title: "Canvas Tote",
    handle: "canvas-tote",
    category: "accessories",
    price: 1200,
    colours: [{ name: "Bone", rgb: [226, 220, 205] }],
    sizes: ["One size"],
    stock: 25,
    description: "Placeholder product for development.",
  },
]

/** A flat-colour 4:5 PNG with a darker band, so image swaps are visible. */
function placeholderPng(rgb: [number, number, number], variant: number): Buffer {
  const width = 400
  const height = 500
  const band = variant === 0 ? [380, 420] : [80, 120]
  const raw = Buffer.alloc((width * 3 + 1) * height)
  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 3 + 1)
    raw[rowStart] = 0
    const shade = y >= band[0] && y < band[1] ? 0.7 : 1
    for (let x = 0; x < width; x++) {
      const offset = rowStart + 1 + x * 3
      raw[offset] = Math.round(rgb[0] * shade)
      raw[offset + 1] = Math.round(rgb[1] * shade)
      raw[offset + 2] = Math.round(rgb[2] * shade)
    }
  }

  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    return c >>> 0
  })
  const crc32 = (data: Buffer) => {
    let c = 0xffffffff
    for (const byte of data) {
      c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8)
    }
    return (c ^ 0xffffffff) >>> 0
  }
  const chunk = (type: string, data: Buffer) => {
    const length = Buffer.alloc(4)
    length.writeUInt32BE(data.length)
    const body = Buffer.concat([Buffer.from(type, "ascii"), data])
    const crc = Buffer.alloc(4)
    crc.writeUInt32BE(crc32(body))
    return Buffer.concat([length, body, crc])
  }

  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header[8] = 8
  header[9] = 2
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ])
}

export default async function seedDevCatalogue({ container }: ExecArgs) {
  if (process.env.NODE_ENV === "production") {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "seed-dev-catalogue is for development only")
  }
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: existing } = await query.graph({
    entity: "product",
    fields: ["handle"],
    filters: { handle: CATALOGUE.map((item) => item.handle) },
  })
  const existingHandles = new Set(existing.map((product) => product.handle))
  const toCreate = CATALOGUE.filter((item) => !existingHandles.has(item.handle))
  if (toCreate.length === 0) {
    logger.info("Dev catalogue products already present.")
    await linkVariantImages(container)
    return
  }

  const [{ data: categories }, { data: salesChannels }, { data: profiles }, { data: locations }, { data: collections }] =
    await Promise.all([
      query.graph({ entity: "product_category", fields: ["id", "handle"] }),
      query.graph({ entity: "sales_channel", fields: ["id"] }),
      query.graph({ entity: "shipping_profile", fields: ["id"] }),
      query.graph({ entity: "stock_location", fields: ["id"] }),
      query.graph({ entity: "product_collection", fields: ["id", "handle"], filters: { handle: COLLECTION.handle } }),
    ])
  if (!salesChannels[0] || !profiles[0] || !locations[0]) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Run medusa db:migrate first: the store setup is missing.")
  }

  let collectionId = collections[0]?.id
  if (!collectionId) {
    const { result } = await createCollectionsWorkflow(container).run({
      input: { collections: [{ title: COLLECTION.title, handle: COLLECTION.handle, metadata: { description: "Placeholder collection for development." } }] },
    })
    collectionId = result[0].id
  }

  for (const item of toCreate) {
    const { result: files } = await uploadFilesWorkflow(container).run({
      input: {
        files: item.colours.flatMap((colour) =>
          [0, 1].map((view) => ({
            filename: `dev-${item.handle}-${colour.name.toLowerCase()}-${view + 1}.png`,
            mimeType: "image/png",
            content: placeholderPng(colour.rgb, view).toString("base64"),
            access: "public" as const,
          }))
        ),
      },
    })

    const categoryId = categories.find((category) => category.handle === item.category)?.id
    const variants = item.colours.flatMap((colour) =>
      item.sizes.map((size) => ({
        title: `${colour.name} / ${size}`,
        sku: `DEV-${item.handle.toUpperCase().replace(/-/g, "")}-${colour.name.slice(0, 3).toUpperCase()}-${size.replace(/\s/g, "").toUpperCase()}`,
        manage_inventory: true,
        allow_backorder: Boolean(item.preorder),
        options: { Colour: colour.name, Size: size },
        prices: [{ amount: item.price, currency_code: "npr" }],
      }))
    )

    const { result: [product] } = await createProductsWorkflow(container).run({
      input: {
        products: [
          {
            title: item.title,
            handle: item.handle,
            description: item.description,
            status: "published",
            shipping_profile_id: profiles[0].id,
            collection_id: collectionId,
            category_ids: categoryId ? [categoryId] : [],
            thumbnail: files[0].url,
            images: files.map((file) => ({ url: file.url })),
            options: [
              { title: "Colour", values: item.colours.map((colour) => colour.name) },
              { title: "Size", values: item.sizes },
            ],
            variants,
            sales_channels: [{ id: salesChannels[0].id }],
            metadata: {
              dev_seed: true,
              ...(item.preorder ? { preorder: true, dispatch_estimate: item.preorder } : {}),
            },
          },
        ],
      },
    })

    const { data: variantRows } = await query.graph({
      entity: "product_variant",
      fields: ["id", "title", "inventory_items.inventory_item_id"],
      filters: { product_id: product.id },
    })
    // Typed explicitly: query.graph types come from .medusa/types, absent in a clean checkout (CI).
    const productVariants = variantRows as {
      id: string
      title: string | null
      inventory_items?: ({ inventory_item_id: string } | null)[] | null
    }[]
    await createInventoryLevelsWorkflow(container).run({
      input: {
        inventory_levels: productVariants.flatMap((variant) =>
          (variant.inventory_items ?? []).map((link) => ({
            inventory_item_id: link!.inventory_item_id,
            location_id: locations[0].id,
            stocked_quantity: item.soldOut ? 0 : variant.title?.endsWith(`/ ${item.lowStockSize}`) ? 2 : item.stock,
          }))
        ),
      },
    })
    if (item.salePrice) {
      await createPriceListsWorkflow(container).run({
        input: {
          price_lists_data: [
            {
              title: `Dev sale: ${item.title}`,
              description: "Placeholder sale for development",
              status: PriceListStatus.ACTIVE,
              prices: productVariants.map((variant) => ({
                variant_id: variant.id,
                amount: item.salePrice!,
                currency_code: "npr",
              })),
            },
          ],
        },
      })
    }
    logger.info(`Created ${item.title}`)
  }
  await linkVariantImages(container)
  logger.info(`Dev catalogue ready: ${toCreate.length} products in "${COLLECTION.title}".`)
}

/**
 * Links each colour's images to that colour's variants, so the product page
 * shows only the selected colour. Dev image file names contain the colour
 * (dev-<handle>-<colour>-1.png). Skips images that already have variants.
 */
async function linkVariantImages(container: ExecArgs["container"]) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: productRows } = await query.graph({
    entity: "product",
    fields: ["id", "metadata", "images.id", "images.url", "images.variants.id", "variants.id", "variants.options.value", "variants.options.option.title"],
    filters: { handle: CATALOGUE.map((item) => item.handle) },
  })
  type VariantRow = { id: string; options?: ({ value: string; option?: { title: string } | null } | null)[] | null }
  const products = productRows as {
    id: string
    images?: ({ id: string; url: string; variants?: ({ id: string } | null)[] | null } | null)[] | null
    variants?: (VariantRow | null)[] | null
  }[]
  let linked = 0
  for (const product of products) {
    for (const image of product.images ?? []) {
      if (!image || (image.variants ?? []).length > 0) {
        continue
      }
      const colour = (product.variants ?? [])
        .flatMap((variant) => variant?.options ?? [])
        .find((option) => option?.option?.title === "Colour" && image.url.toLowerCase().includes(`-${option.value.toLowerCase()}-`))?.value
      if (!colour) {
        continue
      }
      const variantIds = (product.variants ?? [])
        .filter((variant) => variant?.options?.some((option) => option?.option?.title === "Colour" && option.value === colour))
        .map((variant) => variant!.id)
      await batchImageVariantsWorkflow(container).run({ input: { image_id: image.id, add: variantIds, remove: [] } })
      linked++
    }
  }
  logger.info(linked ? `Linked ${linked} images to their colour variants.` : "Variant images already linked.")
}
