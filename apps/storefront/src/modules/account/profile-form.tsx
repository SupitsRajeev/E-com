"use client"

import type { HttpTypes } from "@medusajs/types"
import { useActionState } from "react"
import { updateProfile } from "@/lib/data/customer"

export function ProfileForm({ customer }: { customer: HttpTypes.StoreCustomer }) {
  const [state, action, pending] = useActionState(updateProfile, {})
  return (
    <form action={action} className="flex max-w-lg flex-col gap-5" noValidate>
      {state.error && (
        <p role="alert" className="border-l-2 border-error pl-3 text-sm text-error">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="text-sm text-success">
          {state.success}
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm font-semibold">
          First name
          <input className="input font-normal" name="first_name" defaultValue={customer.first_name ?? ""} autoComplete="given-name" />
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Last name
          <input className="input font-normal" name="last_name" defaultValue={customer.last_name ?? ""} autoComplete="family-name" />
        </label>
      </div>
      <label className="flex flex-col gap-2 text-sm font-semibold">
        Mobile
        <input className="input font-normal" name="phone" type="tel" defaultValue={customer.phone ?? ""} placeholder="98XXXXXXXX" autoComplete="tel-national" />
      </label>
      <p className="text-sm text-stone-600">Email: {customer.email}</p>
      <button type="submit" className="btn btn-primary self-start" disabled={pending}>
        {pending ? <span className="busy-bar" aria-label="Saving" /> : "Save"}
      </button>
    </form>
  )
}
