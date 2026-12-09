import type { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { updateStoresWorkflow } from "@medusajs/medusa/core-flows"
import { NEPAL_CURRENCY_CODE } from "../lib/nepal"

/**
 * Makes NPR prices VAT-inclusive at the currency level, not only for the
 * Nepal region. Prices entered in the admin are stored per currency, so
 * without this Medusa added 13% VAT on top of the shelf price at checkout
 * (a Rs 6,500 hoodie became Rs 7,345 in the cart). Runs once on db:migrate.
 */
export default async function nprPricesTaxInclusive({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: [store] } = await query.graph({
    entity: "store",
    fields: ["id", "supported_currencies.currency_code", "supported_currencies.is_default"],
  })
  if (!store) {
    logger.info("No store yet; skipping NPR tax-inclusive update.")
    return
  }

  const currencies = (store.supported_currencies ?? []).filter(Boolean).map((currency) => ({
    currency_code: currency!.currency_code,
    is_default: currency!.is_default,
    is_tax_inclusive: currency!.currency_code === NEPAL_CURRENCY_CODE ? true : undefined,
  }))
  if (!currencies.some((currency) => currency.currency_code === NEPAL_CURRENCY_CODE)) {
    currencies.push({ currency_code: NEPAL_CURRENCY_CODE, is_default: currencies.length === 0, is_tax_inclusive: true })
  }

  await updateStoresWorkflow(container).run({
    input: { selector: { id: store.id }, update: { supported_currencies: currencies } },
  })
  logger.info("NPR prices are now VAT-inclusive for every region.")
}
