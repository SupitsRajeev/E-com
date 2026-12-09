import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Plus } from "@medusajs/icons"
import { Button, Container, Heading, Table, Text, toast, usePrompt } from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { SizeChartEditor, type SizeChartInput } from "../../components/size-chart-editor"
import { adminFetch, errorMessage, type SizeChart } from "../../lib/api"

const SizeChartsPage = () => {
  const queryClient = useQueryClient()
  const prompt = usePrompt()
  const [editing, setEditing] = useState<SizeChart | null>(null)
  const [open, setOpen] = useState(false)

  const list = useQuery({
    queryKey: ["size-charts"],
    queryFn: () => adminFetch<{ size_charts: SizeChart[]; count: number }>("/size-charts"),
  })

  const save = useMutation({
    mutationFn: (input: SizeChartInput) =>
      editing
        ? adminFetch(`/size-charts/${editing.id}`, { method: "POST", body: input })
        : adminFetch("/size-charts", { method: "POST", body: input }),
    onSuccess: () => {
      toast.success(editing ? "Size chart updated" : "Size chart created")
      setOpen(false)
      queryClient.invalidateQueries({ queryKey: ["size-charts"] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const remove = useMutation({
    mutationFn: (id: string) => adminFetch(`/size-charts/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Size chart deleted")
      queryClient.invalidateQueries({ queryKey: ["size-charts"] })
      queryClient.invalidateQueries({ queryKey: ["product-details"] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const openEditor = (chart: SizeChart | null) => {
    setEditing(chart)
    setOpen(true)
  }

  const onDelete = async (chart: SizeChart) => {
    const confirmed = await prompt({
      title: `Delete "${chart.name}"?`,
      description:
        "This can't be undone. A chart that products still use can't be deleted: give those products another chart first.",
      confirmText: "Delete",
      cancelText: "Cancel",
    })
    if (confirmed) {
      remove.mutate(chart.id)
    }
  }

  const charts = list.data?.size_charts ?? []

  return (
    <Container className="divide-y p-0">
      <div className="flex items-start justify-between gap-4 px-6 py-4">
        <div>
          <Heading level="h1">Size charts</Heading>
          <Text size="small" className="text-ui-fg-subtle mt-1">
            Reusable measurement tables. Attach one to a product from its Product details
            section.
          </Text>
        </div>
        <Button size="small" variant="secondary" onClick={() => openEditor(null)}>
          <Plus /> New chart
        </Button>
      </div>

      {list.isLoading && (
        <Text size="small" className="text-ui-fg-subtle px-6 py-4">
          Loading...
        </Text>
      )}
      {list.isError && (
        <Text size="small" className="text-ui-fg-error px-6 py-4">
          {errorMessage(list.error)}
        </Text>
      )}
      {list.isSuccess && charts.length === 0 && (
        <div className="flex flex-col items-center gap-3 px-6 py-10">
          <Text size="small" className="text-ui-fg-subtle">
            No size charts yet.
          </Text>
          <Button size="small" variant="secondary" onClick={() => openEditor(null)}>
            Create the first chart
          </Button>
        </div>
      )}

      {charts.length > 0 && (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Name</Table.HeaderCell>
              <Table.HeaderCell>Sizes</Table.HeaderCell>
              <Table.HeaderCell>Measurements</Table.HeaderCell>
              <Table.HeaderCell>Unit</Table.HeaderCell>
              <Table.HeaderCell />
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {charts.map((chart) => (
              <Table.Row
                key={chart.id}
                className="cursor-pointer"
                onClick={() => openEditor(chart)}
              >
                <Table.Cell>
                  <Text size="small" weight="plus">
                    {chart.name}
                  </Text>
                </Table.Cell>
                <Table.Cell>{chart.table.rows.map((r) => r.size).join(", ")}</Table.Cell>
                <Table.Cell>{chart.table.columns.join(", ")}</Table.Cell>
                <Table.Cell>{chart.unit}</Table.Cell>
                <Table.Cell className="text-right">
                  <Button
                    size="small"
                    variant="transparent"
                    onClick={(e) => {
                      e.stopPropagation()
                      onDelete(chart)
                    }}
                  >
                    Delete
                  </Button>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      )}

      <SizeChartEditor
        open={open}
        onOpenChange={setOpen}
        chart={editing}
        saving={save.isPending}
        onSave={(input) => save.mutate(input)}
      />
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Size charts",
  nested: "/products",
})

export default SizeChartsPage
