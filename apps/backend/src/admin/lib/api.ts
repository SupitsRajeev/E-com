/**
 * Calls this backend's admin API with the dashboard's own session cookie, so
 * the screens need no extra SDK. Errors carry the API message (for example the
 * staff-access guard's 403 text) so toasts can show it as-is.
 */
export class AdminApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export async function adminFetch<T>(
  path: string,
  init: { method?: string; body?: unknown; query?: Record<string, string | number | undefined> } = {}
): Promise<T> {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(init.query ?? {})) {
    if (value !== undefined && value !== "") {
      params.set(key, String(value))
    }
  }
  const qs = params.toString()
  const res = await fetch(`/admin${path}${qs ? `?${qs}` : ""}`, {
    method: init.method ?? "GET",
    credentials: "include",
    headers: init.body === undefined ? undefined : { "content-type": "application/json" },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  })
  const text = await res.text()
  const json = text ? JSON.parse(text) : {}
  if (!res.ok) {
    throw new AdminApiError(res.status, json?.message || `Request failed (${res.status})`)
  }
  return json as T
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong"
}

// Response shapes of this project's admin routes (src/api/admin).

export type StaffRoleValue =
  | "super_admin"
  | "store_manager"
  | "inventory_manager"
  | "fulfillment_staff"
  | "content_manager"
  | "customer_support"

export type StaffRolesResponse = {
  roles: { value: StaffRoleValue; label: string }[]
  staff: {
    user_id: string
    email: string
    first_name: string | null
    last_name: string | null
    role: StaffRoleValue | null
  }[]
}

export type MyRoleResponse = { role: StaffRoleValue | null; label: string | null }

export type AuditEntry = {
  id: string
  actor_type: string
  actor_id: string | null
  staff_role: string | null
  method: string
  path: string
  action: string
  resource_type: string | null
  resource_id: string | null
  status_code: number
  outcome: "succeeded" | "failed" | "denied"
  ip: string | null
  created_at: string
}

export type AuditTrailResponse = {
  entries: AuditEntry[]
  count: number
  limit: number
  offset: number
}

export type SizeChartTable = {
  columns: string[]
  rows: { size: string; values: Record<string, string | number> }[]
}

export type SizeChart = {
  id: string
  name: string
  unit: "cm" | "in"
  table: SizeChartTable
  notes: string | null
  updated_at?: string
}

export type ProductDetails = {
  id: string
  fabric_composition: string | null
  fabric_weight_gsm: number | null
  care_instructions: string | null
  fit: "slim" | "regular" | "relaxed" | "oversized" | null
  fit_notes: string | null
  model_measurements: string | null
  country_of_origin: string | null
  size_chart?: SizeChart | null
}
