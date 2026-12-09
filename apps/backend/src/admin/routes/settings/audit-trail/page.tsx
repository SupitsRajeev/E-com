import { defineRouteConfig } from "@medusajs/admin-sdk"
import { DocumentText } from "@medusajs/icons"
import { Badge, Button, Container, Heading, Input, Select, Table, Text } from "@medusajs/ui"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import {
  adminFetch,
  errorMessage,
  type AuditEntry,
  type AuditTrailResponse,
  type MyRoleResponse,
  type StaffRolesResponse,
} from "../../../lib/api"

const PAGE_SIZE = 50

const OUTCOME_COLOR: Record<AuditEntry["outcome"], "green" | "orange" | "red"> = {
  succeeded: "green",
  failed: "orange",
  denied: "red",
}

const ALL = "all"

function formatTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "medium",
  })
}

const AuditTrailPage = () => {
  const [outcome, setOutcome] = useState<string>(ALL)
  const [search, setSearch] = useState("")
  const [q, setQ] = useState("")
  const [page, setPage] = useState(0)

  // Wait for typing to pause before querying.
  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(search.trim())
      setPage(0)
    }, 350)
    return () => clearTimeout(timer)
  }, [search])

  const me = useQuery({
    queryKey: ["staff-roles", "me"],
    queryFn: () => adminFetch<MyRoleResponse>("/staff-roles/me"),
  })
  const isSuperAdmin = me.data?.role === "super_admin"

  const list = useQuery({
    queryKey: ["audit-trail", outcome, q, page],
    queryFn: () =>
      adminFetch<AuditTrailResponse>("/audit-trail", {
        query: {
          limit: PAGE_SIZE,
          offset: page * PAGE_SIZE,
          outcome: outcome === ALL ? undefined : outcome,
          q: q || undefined,
        },
      }),
    enabled: isSuperAdmin,
    placeholderData: keepPreviousData,
  })

  // Names for actor ids. Deleted users are no longer listed, so their id shows.
  const staff = useQuery({
    queryKey: ["staff-roles"],
    queryFn: () => adminFetch<StaffRolesResponse>("/staff-roles"),
    enabled: isSuperAdmin,
  })
  const emailById = new Map((staff.data?.staff ?? []).map((s) => [s.user_id, s.email]))

  const count = list.data?.count ?? 0
  const pages = Math.max(1, Math.ceil(count / PAGE_SIZE))

  return (
    <Container className="divide-y p-0">
      <div className="px-6 py-4">
        <Heading level="h1">Audit log</Heading>
        <Text size="small" className="text-ui-fg-subtle mt-1">
          Every change made in the admin, and every request a staff role refused. Request
          contents are never stored. Entries cannot be edited or deleted.
        </Text>
      </div>

      {me.isSuccess && !isSuperAdmin && (
        <Text size="small" className="text-ui-fg-subtle px-6 py-4">
          Only a super administrator can view the audit log.
        </Text>
      )}

      {isSuperAdmin && (
        <>
          <div className="flex flex-wrap items-center gap-3 px-6 py-4">
            <div className="w-64">
              <Input
                size="small"
                type="search"
                placeholder="Search actions, e.g. POST /admin/products"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search the audit log"
              />
            </div>
            <div className="w-44">
              <Select
                size="small"
                value={outcome}
                onValueChange={(value) => {
                  setOutcome(value)
                  setPage(0)
                }}
              >
                <Select.Trigger aria-label="Filter by outcome">
                  <Select.Value />
                </Select.Trigger>
                <Select.Content>
                  <Select.Item value={ALL}>All outcomes</Select.Item>
                  <Select.Item value="succeeded">Succeeded</Select.Item>
                  <Select.Item value="failed">Failed</Select.Item>
                  <Select.Item value="denied">Denied</Select.Item>
                </Select.Content>
              </Select>
            </div>
            <Text size="small" className="text-ui-fg-subtle ml-auto">
              {count} {count === 1 ? "entry" : "entries"}
            </Text>
          </div>

          {list.isError && (
            <Text size="small" className="text-ui-fg-error px-6 py-4">
              {errorMessage(list.error)}
            </Text>
          )}
          {list.data && list.data.entries.length === 0 && (
            <Text size="small" className="text-ui-fg-subtle px-6 py-8 text-center">
              No entries match.
            </Text>
          )}

          {list.data && list.data.entries.length > 0 && (
            <Table>
              <Table.Header>
                <Table.Row>
                  <Table.HeaderCell>When</Table.HeaderCell>
                  <Table.HeaderCell>Who</Table.HeaderCell>
                  <Table.HeaderCell>Action</Table.HeaderCell>
                  <Table.HeaderCell>Record</Table.HeaderCell>
                  <Table.HeaderCell>Outcome</Table.HeaderCell>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {list.data.entries.map((entry) => (
                  <Table.Row key={entry.id}>
                    <Table.Cell className="whitespace-nowrap">
                      <Text size="xsmall">{formatTime(entry.created_at)}</Text>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="flex flex-col">
                        <Text size="xsmall">
                          {(entry.actor_id && emailById.get(entry.actor_id)) ??
                            entry.actor_id ??
                            "unknown"}
                        </Text>
                        <Text size="xsmall" className="text-ui-fg-subtle">
                          {entry.staff_role ?? "no role"}
                        </Text>
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <Text size="xsmall" className="font-mono">
                        {entry.action}
                      </Text>
                    </Table.Cell>
                    <Table.Cell>
                      <Text size="xsmall" className="text-ui-fg-subtle font-mono">
                        {entry.resource_type
                          ? `${entry.resource_type}${entry.resource_id ? ` ${entry.resource_id}` : ""}`
                          : "-"}
                      </Text>
                    </Table.Cell>
                    <Table.Cell>
                      <Badge size="2xsmall" color={OUTCOME_COLOR[entry.outcome]}>
                        {entry.outcome} {entry.status_code}
                      </Badge>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          )}

          <div className="flex items-center justify-end gap-3 px-6 py-4">
            <Text size="small" className="text-ui-fg-subtle">
              Page {page + 1} of {pages}
            </Text>
            <Button
              size="small"
              variant="secondary"
              disabled={page === 0 || list.isFetching}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              size="small"
              variant="secondary"
              disabled={page + 1 >= pages || list.isFetching}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </>
      )}
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Audit log",
  icon: DocumentText,
})

export default AuditTrailPage
