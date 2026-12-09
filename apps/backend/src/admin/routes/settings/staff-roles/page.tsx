import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Users } from "@medusajs/icons"
import {
  Badge,
  Button,
  Container,
  Heading,
  Select,
  Table,
  Text,
  toast,
  usePrompt,
} from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  adminFetch,
  errorMessage,
  type MyRoleResponse,
  type StaffRolesResponse,
  type StaffRoleValue,
} from "../../../lib/api"

// Plain-language summary of ROLE_WRITE in modules/staff-access/policies.ts.
// Keep the two in step when a role's permissions change.
const ROLE_HELP: Record<StaffRoleValue, string> = {
  super_admin: "Everything, including staff, API keys, store settings and the audit log.",
  store_manager:
    "Products, stock, orders, payments, customers, promotions, pricing and shipping. Store settings and staff are view-only.",
  inventory_manager: "Products, product details, size charts and stock levels.",
  fulfillment_staff: "Orders, fulfilments, returns, exchanges and claims.",
  content_manager: "Categories, collections and image uploads. Everything else is view-only.",
  customer_support: "Customers, returns and exchanges. Orders are view-only.",
}

const StaffRolesPage = () => {
  const queryClient = useQueryClient()
  const prompt = usePrompt()

  const me = useQuery({
    queryKey: ["staff-roles", "me"],
    queryFn: () => adminFetch<MyRoleResponse>("/staff-roles/me"),
  })
  const isSuperAdmin = me.data?.role === "super_admin"

  const list = useQuery({
    queryKey: ["staff-roles"],
    queryFn: () => adminFetch<StaffRolesResponse>("/staff-roles"),
    enabled: isSuperAdmin,
  })

  const assign = useMutation({
    mutationFn: (input: { user_id: string; role: StaffRoleValue }) =>
      adminFetch("/staff-roles", { method: "POST", body: input }),
    onSuccess: () => {
      toast.success("Role updated")
      queryClient.invalidateQueries({ queryKey: ["staff-roles"] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const remove = useMutation({
    mutationFn: (userId: string) =>
      adminFetch(`/staff-roles/${userId}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Role removed")
      queryClient.invalidateQueries({ queryKey: ["staff-roles"] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const onRemove = async (userId: string, email: string) => {
    const confirmed = await prompt({
      title: "Remove this role?",
      description: `${email} keeps their login but loses access to the admin until given a new role.`,
      confirmText: "Remove role",
      cancelText: "Cancel",
    })
    if (confirmed) {
      remove.mutate(userId)
    }
  }

  const roles = list.data?.roles ?? []
  const labelFor = (value: StaffRoleValue | null) =>
    roles.find((r) => r.value === value)?.label ?? "No role"

  return (
    <Container className="divide-y p-0">
      <div className="flex items-start justify-between gap-4 px-6 py-4">
        <div>
          <Heading level="h1">Staff roles</Heading>
          <Text size="small" className="text-ui-fg-subtle mt-1">
            Each team member gets one role. It is checked on every admin request, and
            refused attempts appear in the audit log. Invite new staff from Settings &gt;
            Users, then give them a role here.
          </Text>
        </div>
        {me.data?.label && (
          <Badge size="small" className="shrink-0 whitespace-nowrap">
            You: {me.data.label}
          </Badge>
        )}
      </div>

      {me.isLoading && (
        <Text size="small" className="text-ui-fg-subtle px-6 py-4">
          Loading...
        </Text>
      )}
      {me.isSuccess && !isSuperAdmin && (
        <Text size="small" className="text-ui-fg-subtle px-6 py-4">
          Only a super administrator can view and change staff roles.
        </Text>
      )}
      {list.isError && (
        <Text size="small" className="text-ui-fg-error px-6 py-4">
          {errorMessage(list.error)}
        </Text>
      )}

      {isSuperAdmin && list.data && (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Team member</Table.HeaderCell>
              <Table.HeaderCell>Role</Table.HeaderCell>
              <Table.HeaderCell>Can do</Table.HeaderCell>
              <Table.HeaderCell />
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {list.data.staff.map((member) => {
              const name = [member.first_name, member.last_name].filter(Boolean).join(" ")
              return (
                <Table.Row key={member.user_id}>
                  <Table.Cell>
                    <div className="flex flex-col py-2">
                      <Text size="small" weight="plus">
                        {name || member.email}
                      </Text>
                      {name && (
                        <Text size="xsmall" className="text-ui-fg-subtle">
                          {member.email}
                        </Text>
                      )}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="w-56">
                      <Select
                        size="small"
                        value={member.role ?? undefined}
                        onValueChange={(value) =>
                          assign.mutate({
                            user_id: member.user_id,
                            role: value as StaffRoleValue,
                          })
                        }
                        disabled={assign.isPending}
                      >
                        <Select.Trigger>
                          <Select.Value placeholder="No role (no access)" />
                        </Select.Trigger>
                        <Select.Content>
                          {roles.map((role) => (
                            <Select.Item key={role.value} value={role.value}>
                              {role.label}
                            </Select.Item>
                          ))}
                        </Select.Content>
                      </Select>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <Text size="xsmall" className="text-ui-fg-subtle max-w-md whitespace-normal">
                      {member.role ? ROLE_HELP[member.role] : "Nothing until a role is assigned."}
                    </Text>
                  </Table.Cell>
                  <Table.Cell className="text-right">
                    {member.role && (
                      <Button
                        size="small"
                        variant="transparent"
                        onClick={() => onRemove(member.user_id, member.email)}
                        disabled={remove.isPending}
                        aria-label={`Remove ${labelFor(member.role)} role from ${member.email}`}
                      >
                        Remove role
                      </Button>
                    )}
                  </Table.Cell>
                </Table.Row>
              )
            })}
          </Table.Body>
        </Table>
      )}
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Staff roles",
  icon: Users,
})

export default StaffRolesPage
