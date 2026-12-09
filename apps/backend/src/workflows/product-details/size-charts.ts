import { MedusaError } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { PRODUCT_DETAILS_MODULE } from "../../modules/product-details"
import type ProductDetailsModuleService from "../../modules/product-details/service"

export type SizeChartRow = { size: string; values: Record<string, number | string> }
export type SizeChartTable = { columns: string[]; rows: SizeChartRow[] }

export type SizeChartInput = {
  name: string
  unit: "cm" | "in"
  columns: string[]
  rows: SizeChartRow[]
  notes?: string | null
}

const resolveService = (container: { resolve: <T>(key: string) => T }) =>
  container.resolve<ProductDetailsModuleService>(PRODUCT_DETAILS_MODULE)

function validateTable(table: SizeChartTable): SizeChartTable {
  const columns = new Set(table.columns)
  const sizes = new Set<string>()
  for (const row of table.rows) {
    if (sizes.has(row.size)) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, `Size ${row.size} appears twice`)
    }
    sizes.add(row.size)
    const unknown = Object.keys(row.values).filter((key) => !columns.has(key))
    if (unknown.length) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Size ${row.size} has values for unknown columns: ${unknown.join(", ")}`
      )
    }
  }
  return table
}

const createSizeChartStep = createStep(
  "create-size-chart",
  async (input: SizeChartInput, { container }) => {
    const { columns, rows, ...rest } = input
    const chart = await resolveService(container).createSizeCharts({
      ...rest,
      table: validateTable({ columns, rows }),
    })
    return new StepResponse(chart, chart.id)
  },
  async (id, { container }) => {
    if (id) {
      await resolveService(container).deleteSizeCharts(id)
    }
  }
)

const updateSizeChartStep = createStep(
  "update-size-chart",
  async (input: Partial<SizeChartInput> & { id: string }, { container }) => {
    const service = resolveService(container)
    const previous = await service.retrieveSizeChart(input.id)
    const { id, columns, rows, ...rest } = input
    const previousTable = previous.table as unknown as SizeChartTable

    const update: Record<string, unknown> = { id, ...rest }
    if (columns || rows) {
      update.table = validateTable({
        columns: columns ?? previousTable.columns,
        rows: rows ?? previousTable.rows,
      })
    }
    const chart = await service.updateSizeCharts(update)
    return new StepResponse(chart, previous)
  },
  async (previous, { container }) => {
    if (!previous) {
      return
    }
    await resolveService(container).updateSizeCharts({
      id: previous.id,
      name: previous.name,
      unit: previous.unit,
      table: previous.table,
      notes: previous.notes,
    })
  }
)

const deleteSizeChartStep = createStep(
  "delete-size-chart",
  async (input: { id: string }, { container }) => {
    const service = resolveService(container)
    const inUse = await service.listProductDetails({ size_chart_id: input.id }, { take: 1 })
    if (inUse.length) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        "This size chart is used by products. Assign them another chart first."
      )
    }
    await service.softDeleteSizeCharts(input.id)
    return new StepResponse(undefined, input.id)
  },
  async (id, { container }) => {
    if (id) {
      await resolveService(container).restoreSizeCharts(id)
    }
  }
)

export const createSizeChartWorkflow = createWorkflow(
  "create-size-chart",
  (input: SizeChartInput) => new WorkflowResponse(createSizeChartStep(input))
)

export const updateSizeChartWorkflow = createWorkflow(
  "update-size-chart",
  (input: Partial<SizeChartInput> & { id: string }) =>
    new WorkflowResponse(updateSizeChartStep(input))
)

export const deleteSizeChartWorkflow = createWorkflow(
  "delete-size-chart",
  (input: { id: string }) => {
    deleteSizeChartStep(input)
    return new WorkflowResponse(undefined)
  }
)
