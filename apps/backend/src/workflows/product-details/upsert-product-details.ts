import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { PRODUCT_DETAILS_MODULE } from "../../modules/product-details"
import type ProductDetailsModuleService from "../../modules/product-details/service"

export type ProductDetailsFields = {
  fabric_composition?: string | null
  fabric_weight_gsm?: number | null
  care_instructions?: string | null
  fit?: "slim" | "regular" | "relaxed" | "oversized" | null
  fit_notes?: string | null
  model_measurements?: string | null
  country_of_origin?: string | null
  size_chart_id?: string | null
}

export type UpsertProductDetailsInput = {
  product_id: string
  details: ProductDetailsFields
}

type Compensation =
  | { kind: "created"; product_id: string; details_id: string }
  | { kind: "updated"; previous: Record<string, unknown> & { id: string } }

const upsertProductDetailsStep = createStep(
  "upsert-product-details",
  async (input: UpsertProductDetailsInput, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const link = container.resolve(ContainerRegistrationKeys.LINK)
    const service = container.resolve<ProductDetailsModuleService>(PRODUCT_DETAILS_MODULE)

    // Throws NOT_FOUND for an unknown product.
    const { data: [product] } = await query.graph(
      {
        entity: "product",
        fields: ["id", "product_details.*"],
        filters: { id: input.product_id },
      },
      { throwIfKeyNotFound: true }
    )
    const existing = (product as { product_details?: Record<string, unknown> & { id: string } })
      .product_details

    if (existing) {
      const updated = await service.updateProductDetails({ id: existing.id, ...input.details })
      return new StepResponse(updated, { kind: "updated", previous: existing } as Compensation)
    }

    const created = await service.createProductDetails(input.details)
    await link.create({
      [Modules.PRODUCT]: { product_id: input.product_id },
      [PRODUCT_DETAILS_MODULE]: { product_details_id: created.id },
    })
    return new StepResponse(created, {
      kind: "created",
      product_id: input.product_id,
      details_id: created.id,
    } as Compensation)
  },
  async (compensation, { container }) => {
    if (!compensation) {
      return
    }
    const service = container.resolve<ProductDetailsModuleService>(PRODUCT_DETAILS_MODULE)
    if (compensation.kind === "updated") {
      const { id, size_chart, size_chart_id, created_at, updated_at, deleted_at, ...fields } =
        compensation.previous as Record<string, unknown> & { id: string }
      await service.updateProductDetails({
        id,
        ...fields,
        size_chart_id: (size_chart_id as string | null | undefined) ?? null,
      })
      return
    }
    const link = container.resolve(ContainerRegistrationKeys.LINK)
    await link.dismiss({
      [Modules.PRODUCT]: { product_id: compensation.product_id },
      [PRODUCT_DETAILS_MODULE]: { product_details_id: compensation.details_id },
    })
    await service.deleteProductDetails(compensation.details_id)
  }
)

export const upsertProductDetailsWorkflow = createWorkflow(
  "upsert-product-details",
  (input: UpsertProductDetailsInput) => {
    const details = upsertProductDetailsStep(input)
    return new WorkflowResponse(details)
  }
)
