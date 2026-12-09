import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminProduct, DetailWidgetProps } from "@medusajs/framework/types"
import { PencilSquare } from "@medusajs/icons"
import {
  Button,
  Container,
  Drawer,
  Heading,
  IconButton,
  Input,
  Label,
  Select,
  Text,
  Textarea,
  toast,
} from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect, useState, type ReactNode } from "react"
import { adminFetch, errorMessage, type ProductDetails, type SizeChart } from "../lib/api"

const FITS = [
  { value: "slim", label: "Slim" },
  { value: "regular", label: "Regular" },
  { value: "relaxed", label: "Relaxed" },
  { value: "oversized", label: "Oversized" },
] as const

const NONE = "none"

type Form = {
  fabric_composition: string
  fabric_weight_gsm: string
  care_instructions: string
  fit: string
  fit_notes: string
  model_measurements: string
  country_of_origin: string
  size_chart_id: string
}

function toForm(details: ProductDetails | null): Form {
  return {
    fabric_composition: details?.fabric_composition ?? "",
    fabric_weight_gsm: details?.fabric_weight_gsm?.toString() ?? "",
    care_instructions: details?.care_instructions ?? "",
    fit: details?.fit ?? NONE,
    fit_notes: details?.fit_notes ?? "",
    model_measurements: details?.model_measurements ?? "",
    country_of_origin: details?.country_of_origin ?? "",
    size_chart_id: details?.size_chart?.id ?? NONE,
  }
}

const text = (value: string) => value.trim() || null

const ROWS: { key: keyof ProductDetails; label: string }[] = [
  { key: "fabric_composition", label: "Fabric" },
  { key: "fabric_weight_gsm", label: "Weight" },
  { key: "fit", label: "Fit" },
  { key: "fit_notes", label: "Fit notes" },
  { key: "model_measurements", label: "Model" },
  { key: "care_instructions", label: "Care" },
  { key: "country_of_origin", label: "Made in" },
]

function display(details: ProductDetails, key: keyof ProductDetails): string | null {
  const value = details[key]
  if (value === null || value === undefined || value === "") {
    return null
  }
  if (key === "fabric_weight_gsm") {
    return `${value} gsm`
  }
  if (key === "fit") {
    return FITS.find((f) => f.value === value)?.label ?? String(value)
  }
  return String(value)
}

const ProductDetailsWidget = ({ data: product }: DetailWidgetProps<AdminProduct>) => {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<Form>(toForm(null))

  const details = useQuery({
    queryKey: ["product-details", product.id],
    queryFn: () =>
      adminFetch<{ product_details: ProductDetails | null }>(`/products/${product.id}/details`),
  })

  const charts = useQuery({
    queryKey: ["size-charts"],
    queryFn: () => adminFetch<{ size_charts: SizeChart[] }>("/size-charts"),
    enabled: open,
  })

  useEffect(() => {
    if (open) {
      setForm(toForm(details.data?.product_details ?? null))
    }
  }, [open, details.data])

  const save = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      adminFetch(`/products/${product.id}/details`, { method: "POST", body }),
    onSuccess: () => {
      toast.success("Product details saved")
      setOpen(false)
      queryClient.invalidateQueries({ queryKey: ["product-details", product.id] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const set = (key: keyof Form) => (value: string) => setForm((f) => ({ ...f, [key]: value }))

  const submit = () => {
    const gsm = form.fabric_weight_gsm.trim()
    if (gsm && !/^\d+$/.test(gsm)) {
      toast.error("Fabric weight must be a whole number of grams per square metre.")
      return
    }
    save.mutate({
      fabric_composition: text(form.fabric_composition),
      fabric_weight_gsm: gsm ? Number(gsm) : null,
      care_instructions: text(form.care_instructions),
      fit: form.fit === NONE ? null : form.fit,
      fit_notes: text(form.fit_notes),
      model_measurements: text(form.model_measurements),
      country_of_origin: text(form.country_of_origin),
      size_chart_id: form.size_chart_id === NONE ? null : form.size_chart_id,
    })
  }

  const current = details.data?.product_details ?? null
  const filled = current ? ROWS.filter((row) => display(current, row.key) !== null) : []

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">Product details</Heading>
        <IconButton
          size="small"
          variant="transparent"
          aria-label="Edit product details"
          onClick={() => setOpen(true)}
        >
          <PencilSquare />
        </IconButton>
      </div>

      {details.isError && (
        <Text size="small" className="text-ui-fg-error px-6 py-4">
          {errorMessage(details.error)}
        </Text>
      )}
      {details.isSuccess && filled.length === 0 && !current?.size_chart && (
        <Text size="small" className="text-ui-fg-subtle px-6 py-4">
          No fabric, fit or care information yet. Shoppers see these on the product page.
        </Text>
      )}
      {current &&
        filled.map((row) => (
          <div key={row.key} className="grid grid-cols-[8rem_1fr] gap-4 px-6 py-3">
            <Text size="small" weight="plus" className="text-ui-fg-subtle">
              {row.label}
            </Text>
            <Text size="small" className="whitespace-pre-line">
              {display(current, row.key)}
            </Text>
          </div>
        ))}
      {current?.size_chart && (
        <div className="grid grid-cols-[8rem_1fr] gap-4 px-6 py-3">
          <Text size="small" weight="plus" className="text-ui-fg-subtle">
            Size chart
          </Text>
          <Text size="small">{current.size_chart.name}</Text>
        </div>
      )}

      <Drawer open={open} onOpenChange={setOpen}>
        <Drawer.Content>
          <Drawer.Header>
            <Drawer.Title>Product details</Drawer.Title>
          </Drawer.Header>
          <Drawer.Body className="flex flex-col gap-4 overflow-y-auto">
            <Field id="pd-fabric" label="Fabric composition">
              <Input
                id="pd-fabric"
                placeholder="e.g. 100% organic cotton, heavyweight jersey"
                value={form.fabric_composition}
                onChange={(e) => set("fabric_composition")(e.target.value)}
              />
            </Field>
            <Field id="pd-gsm" label="Fabric weight (gsm)">
              <Input
                id="pd-gsm"
                inputMode="numeric"
                placeholder="e.g. 280"
                value={form.fabric_weight_gsm}
                onChange={(e) => set("fabric_weight_gsm")(e.target.value)}
              />
            </Field>
            <Field id="pd-fit" label="Fit">
              <Select value={form.fit} onValueChange={set("fit")}>
                <Select.Trigger id="pd-fit">
                  <Select.Value />
                </Select.Trigger>
                <Select.Content>
                  <Select.Item value={NONE}>Not set</Select.Item>
                  {FITS.map((fit) => (
                    <Select.Item key={fit.value} value={fit.value}>
                      {fit.label}
                    </Select.Item>
                  ))}
                </Select.Content>
              </Select>
            </Field>
            <Field id="pd-fit-notes" label="Fit notes">
              <Textarea
                id="pd-fit-notes"
                placeholder="e.g. Dropped shoulders, boxy body. Size down for a closer fit."
                value={form.fit_notes}
                onChange={(e) => set("fit_notes")(e.target.value)}
              />
            </Field>
            <Field id="pd-model" label="Model measurements">
              <Input
                id="pd-model"
                placeholder="e.g. Model is 182 cm, wears L"
                value={form.model_measurements}
                onChange={(e) => set("model_measurements")(e.target.value)}
              />
            </Field>
            <Field id="pd-care" label="Care instructions">
              <Textarea
                id="pd-care"
                placeholder="e.g. Machine wash cold inside out. Do not tumble dry."
                value={form.care_instructions}
                onChange={(e) => set("care_instructions")(e.target.value)}
              />
            </Field>
            <Field id="pd-origin" label="Country of origin">
              <Input
                id="pd-origin"
                placeholder="e.g. Nepal"
                value={form.country_of_origin}
                onChange={(e) => set("country_of_origin")(e.target.value)}
              />
            </Field>
            <Field id="pd-chart" label="Size chart">
              <Select value={form.size_chart_id} onValueChange={set("size_chart_id")}>
                <Select.Trigger id="pd-chart">
                  <Select.Value placeholder={charts.isLoading ? "Loading..." : undefined} />
                </Select.Trigger>
                <Select.Content>
                  <Select.Item value={NONE}>No size chart</Select.Item>
                  {(charts.data?.size_charts ?? []).map((chart) => (
                    <Select.Item key={chart.id} value={chart.id}>
                      {chart.name}
                    </Select.Item>
                  ))}
                </Select.Content>
              </Select>
              <Text size="xsmall" className="text-ui-fg-subtle">
                Manage charts under Products &gt; Size charts.
              </Text>
            </Field>
          </Drawer.Body>
          <Drawer.Footer>
            <Drawer.Close asChild>
              <Button variant="secondary" size="small">
                Cancel
              </Button>
            </Drawer.Close>
            <Button size="small" onClick={submit} isLoading={save.isPending}>
              Save
            </Button>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer>
    </Container>
  )
}

const Field = ({
  id,
  label,
  children,
}: {
  id: string
  label: string
  children: ReactNode
}) => (
  <div className="flex flex-col gap-2">
    <Label htmlFor={id} size="small" weight="plus">
      {label}
    </Label>
    {children}
  </div>
)

export const config = defineWidgetConfig({
  zone: "product.details.side",
})

export default ProductDetailsWidget
