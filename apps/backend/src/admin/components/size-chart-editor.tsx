import { Trash, Plus } from "@medusajs/icons"
import {
  Button,
  Drawer,
  IconButton,
  Input,
  Label,
  Select,
  Text,
  Textarea,
  toast,
} from "@medusajs/ui"
import { useEffect, useState } from "react"
import type { SizeChart } from "../lib/api"

export type SizeChartInput = {
  name: string
  unit: "cm" | "in"
  columns: string[]
  rows: { size: string; values: Record<string, string | number> }[]
  notes: string | null
}

type Draft = {
  name: string
  unit: "cm" | "in"
  columns: string[]
  rows: { size: string; values: string[] }[]
  notes: string
}

const MAX_COLUMNS = 12
const MAX_ROWS = 30

const EMPTY: Draft = {
  name: "",
  unit: "cm",
  columns: ["Chest", "Length", "Shoulder", "Sleeve"],
  rows: ["S", "M", "L", "XL"].map((size) => ({ size, values: ["", "", "", ""] })),
  notes: "",
}

function toDraft(chart: SizeChart): Draft {
  const columns = chart.table.columns
  return {
    name: chart.name,
    unit: chart.unit,
    columns: [...columns],
    rows: chart.table.rows.map((row) => ({
      size: row.size,
      values: columns.map((c) => (row.values[c] === undefined ? "" : String(row.values[c]))),
    })),
    notes: chart.notes ?? "",
  }
}

/** Numbers are stored as numbers so the storefront can convert cm and inches. */
function toValue(raw: string): string | number {
  const trimmed = raw.trim()
  return trimmed !== "" && /^\d+(\.\d+)?$/.test(trimmed) ? Number(trimmed) : trimmed
}

function validate(draft: Draft): string | null {
  if (!draft.name.trim()) {
    return "Give the chart a name."
  }
  const columns = draft.columns.map((c) => c.trim())
  if (columns.some((c) => !c)) {
    return "Every measurement needs a name."
  }
  if (new Set(columns.map((c) => c.toLowerCase())).size !== columns.length) {
    return "Measurement names must be different from each other."
  }
  const sizes = draft.rows.map((r) => r.size.trim())
  if (sizes.some((s) => !s)) {
    return "Every row needs a size label."
  }
  if (new Set(sizes.map((s) => s.toLowerCase())).size !== sizes.length) {
    return "Each size can appear only once."
  }
  return null
}

function toInput(draft: Draft): SizeChartInput {
  const columns = draft.columns.map((c) => c.trim())
  return {
    name: draft.name.trim(),
    unit: draft.unit,
    columns,
    rows: draft.rows.map((row) => ({
      size: row.size.trim(),
      values: Object.fromEntries(
        columns
          .map((column, i) => [column, toValue(row.values[i] ?? "")] as const)
          .filter(([, value]) => value !== "")
      ),
    })),
    notes: draft.notes.trim() || null,
  }
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  chart: SizeChart | null
  saving: boolean
  onSave: (input: SizeChartInput) => void
}

export const SizeChartEditor = ({ open, onOpenChange, chart, saving, onSave }: Props) => {
  const [draft, setDraft] = useState<Draft>(EMPTY)

  useEffect(() => {
    if (open) {
      setDraft(chart ? toDraft(chart) : EMPTY)
    }
  }, [open, chart])

  const setColumn = (index: number, name: string) =>
    setDraft((d) => ({ ...d, columns: d.columns.map((c, i) => (i === index ? name : c)) }))

  const addColumn = () =>
    setDraft((d) => ({
      ...d,
      columns: [...d.columns, ""],
      rows: d.rows.map((r) => ({ ...r, values: [...r.values, ""] })),
    }))

  const removeColumn = (index: number) =>
    setDraft((d) => ({
      ...d,
      columns: d.columns.filter((_, i) => i !== index),
      rows: d.rows.map((r) => ({ ...r, values: r.values.filter((_, i) => i !== index) })),
    }))

  const setCell = (row: number, col: number, value: string) =>
    setDraft((d) => ({
      ...d,
      rows: d.rows.map((r, i) =>
        i === row ? { ...r, values: r.values.map((v, j) => (j === col ? value : v)) } : r
      ),
    }))

  const setSize = (row: number, size: string) =>
    setDraft((d) => ({ ...d, rows: d.rows.map((r, i) => (i === row ? { ...r, size } : r)) }))

  const addRow = () =>
    setDraft((d) => ({
      ...d,
      rows: [...d.rows, { size: "", values: d.columns.map(() => "") }],
    }))

  const removeRow = (index: number) =>
    setDraft((d) => ({ ...d, rows: d.rows.filter((_, i) => i !== index) }))

  const submit = () => {
    const problem = validate(draft)
    if (problem) {
      toast.error(problem)
      return
    }
    onSave(toInput(draft))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <Drawer.Content className="max-w-3xl">
        <Drawer.Header>
          <Drawer.Title>{chart ? "Edit size chart" : "New size chart"}</Drawer.Title>
        </Drawer.Header>
        <Drawer.Body className="flex flex-col gap-6 overflow-y-auto">
          <div className="grid grid-cols-[1fr_10rem] gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="size-chart-name" size="small" weight="plus">
                Name
              </Label>
              <Input
                id="size-chart-name"
                placeholder="e.g. Oversized tee"
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label size="small" weight="plus">
                Unit
              </Label>
              <Select
                value={draft.unit}
                onValueChange={(unit) => setDraft((d) => ({ ...d, unit: unit as "cm" | "in" }))}
              >
                <Select.Trigger aria-label="Unit">
                  <Select.Value />
                </Select.Trigger>
                <Select.Content>
                  <Select.Item value="cm">Centimetres</Select.Item>
                  <Select.Item value="in">Inches</Select.Item>
                </Select.Content>
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label size="small" weight="plus">
              Measurements
            </Label>
            <Text size="xsmall" className="text-ui-fg-subtle">
              Garment measurements laid flat, in {draft.unit === "cm" ? "centimetres" : "inches"}.
              Leave a cell empty if it does not apply.
            </Text>
            <div className="border-ui-border-base overflow-x-auto rounded-md border">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-ui-bg-subtle">
                    <th className="txt-compact-xsmall-plus text-ui-fg-subtle w-24 px-2 py-2 text-left">
                      Size
                    </th>
                    {draft.columns.map((column, c) => (
                      <th key={c} className="px-1 py-1">
                        <div className="flex items-center gap-1">
                          <Input
                            size="small"
                            value={column}
                            placeholder="Measurement"
                            aria-label={`Measurement ${c + 1} name`}
                            onChange={(e) => setColumn(c, e.target.value)}
                          />
                          {draft.columns.length > 1 && (
                            <IconButton
                              size="small"
                              variant="transparent"
                              aria-label={`Remove ${column || "measurement"}`}
                              onClick={() => removeColumn(c)}
                            >
                              <Trash />
                            </IconButton>
                          )}
                        </div>
                      </th>
                    ))}
                    <th className="w-10" />
                  </tr>
                </thead>
                <tbody>
                  {draft.rows.map((row, r) => (
                    <tr key={r} className="border-ui-border-base border-t">
                      <td className="px-1 py-1">
                        <Input
                          size="small"
                          value={row.size}
                          placeholder="Size"
                          aria-label={`Row ${r + 1} size`}
                          onChange={(e) => setSize(r, e.target.value)}
                        />
                      </td>
                      {row.values.map((value, c) => (
                        <td key={c} className="px-1 py-1">
                          <Input
                            size="small"
                            inputMode="decimal"
                            value={value}
                            aria-label={`${row.size || `Row ${r + 1}`} ${draft.columns[c] || "value"}`}
                            onChange={(e) => setCell(r, c, e.target.value)}
                          />
                        </td>
                      ))}
                      <td className="px-1 py-1">
                        {draft.rows.length > 1 && (
                          <IconButton
                            size="small"
                            variant="transparent"
                            aria-label={`Remove size ${row.size || r + 1}`}
                            onClick={() => removeRow(r)}
                          >
                            <Trash />
                          </IconButton>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex gap-2">
              <Button
                size="small"
                variant="secondary"
                onClick={addRow}
                disabled={draft.rows.length >= MAX_ROWS}
              >
                <Plus /> Add size
              </Button>
              <Button
                size="small"
                variant="secondary"
                onClick={addColumn}
                disabled={draft.columns.length >= MAX_COLUMNS}
              >
                <Plus /> Add measurement
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="size-chart-notes" size="small" weight="plus">
              Notes (optional)
            </Label>
            <Textarea
              id="size-chart-notes"
              placeholder="e.g. Model is 180 cm and wears M. Size down for a regular fit."
              value={draft.notes}
              maxLength={1000}
              onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
            />
          </div>
        </Drawer.Body>
        <Drawer.Footer>
          <Drawer.Close asChild>
            <Button variant="secondary" size="small">
              Cancel
            </Button>
          </Drawer.Close>
          <Button size="small" onClick={submit} isLoading={saving}>
            Save chart
          </Button>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer>
  )
}
