import type { MedusaContainer } from "@medusajs/framework"
import {
  ContainerRegistrationKeys,
  ModuleRegistrationName,
  Modules,
} from "@medusajs/framework/utils"
import {
  createApiKeysWorkflow,
  createProductCategoriesWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createStockLocationsWorkflow,
  createStoresWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
} from "@medusajs/medusa/core-flows"
import {
  NEPAL_COUNTRY_CODE,
  NEPAL_CURRENCY_CODE,
  NEPAL_VAT_RATE,
} from "../lib/nepal"

/**
 * Runs once, on the first `medusa db:migrate`, and creates the bare store:
 * one sales channel and publishable key, the Nepal region (NPR, VAT-inclusive
 * prices, 13% VAT), a Kathmandu stock location, a Nepal delivery zone and the
 * five launch categories. It creates no products and no business figures
 * that the owner hasn't supplied: the delivery rate below is a placeholder to
 * change in Settings > Locations & Shipping before launch, and Phase 5
 * replaces it with district-based rates.
 */
export default async function initialDataSeed({
  container,
}: {
  container: MedusaContainer
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const fulfillmentModuleService = container.resolve(ModuleRegistrationName.FULFILLMENT)

  logger.info("Setting up the Nepal store...")

  const {
    result: [salesChannel],
  } = await createSalesChannelsWorkflow(container).run({
    input: {
      salesChannelsData: [{ name: "Web store", description: "The public website" }],
    },
  })

  const {
    result: [publishableKey],
  } = await createApiKeysWorkflow(container).run({
    input: {
      api_keys: [{ title: "Web storefront", type: "publishable", created_by: "" }],
    },
  })
  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: { id: publishableKey.id, add: [salesChannel.id] },
  })

  await createStoresWorkflow(container).run({
    input: {
      stores: [
        {
          name: process.env.STORE_NAME || "Store",
          supported_currencies: [{ currency_code: NEPAL_CURRENCY_CODE, is_default: true }],
          default_sales_channel_id: salesChannel.id,
        },
      ],
    },
  })

  const {
    result: [region],
  } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: "Nepal",
          currency_code: NEPAL_CURRENCY_CODE,
          countries: [NEPAL_COUNTRY_CODE],
          automatic_taxes: true,
          is_tax_inclusive: true,
          // Cash on delivery and bank transfer are recorded through Medusa's
          // manual provider; eSewa and Khalti providers are added in Phase 5.
          payment_providers: ["pp_system_default"],
        },
      ],
    },
  })

  await createTaxRegionsWorkflow(container).run({
    input: [
      {
        country_code: NEPAL_COUNTRY_CODE,
        provider_id: "tp_system",
        default_tax_rate: { name: "VAT", code: "VAT", rate: NEPAL_VAT_RATE },
      },
    ],
  })

  const {
    result: [warehouse],
  } = await createStockLocationsWorkflow(container).run({
    input: {
      locations: [
        {
          name: "Kathmandu warehouse",
          address: { city: "Kathmandu", country_code: NEPAL_COUNTRY_CODE, address_1: "" },
        },
      ],
    },
  })
  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: warehouse.id },
    [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
  })

  // Created by a core migration.
  const { data: shippingProfiles } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  })
  const shippingProfile = shippingProfiles[0]

  const fulfillmentSet = await fulfillmentModuleService.createFulfillmentSets({
    name: "Nepal delivery",
    type: "shipping",
    service_zones: [
      {
        name: "Nepal",
        geo_zones: [{ country_code: NEPAL_COUNTRY_CODE, type: "country" }],
      },
    ],
  })
  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: warehouse.id },
    [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
  })

  await createShippingOptionsWorkflow(container).run({
    input: [
      {
        name: "Standard delivery",
        price_type: "flat",
        provider_id: "manual_manual",
        service_zone_id: fulfillmentSet.service_zones[0].id,
        shipping_profile_id: shippingProfile.id,
        type: {
          label: "Standard",
          description: "Delivered by courier.",
          code: "standard",
        },
        // PLACEHOLDER: set the real rate in the admin before launch.
        prices: [
          { currency_code: NEPAL_CURRENCY_CODE, amount: 0 },
          { region_id: region.id, amount: 0 },
        ],
        rules: [
          { attribute: "enabled_in_store", value: "true", operator: "eq" },
          { attribute: "is_return", value: "false", operator: "eq" },
        ],
      },
    ],
  })

  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: { id: warehouse.id, add: [salesChannel.id] },
  })

  await createProductCategoriesWorkflow(container).run({
    input: {
      product_categories: [
        { name: "T-shirts", handle: "t-shirts", is_active: true, rank: 0 },
        { name: "Hoodies", handle: "hoodies", is_active: true, rank: 1 },
        { name: "Jackets", handle: "jackets", is_active: true, rank: 2 },
        { name: "Pants", handle: "pants", is_active: true, rank: 3 },
        { name: "Accessories", handle: "accessories", is_active: true, rank: 4 },
      ],
    },
  })

  logger.info(
    `Nepal store ready. Publishable key for the storefront: ${publishableKey.token}. ` +
      "Set the delivery rate in Settings > Locations & Shipping before launch."
  )
}
