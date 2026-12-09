"use client"

import { useActionState } from "react"
import { addAddress } from "@/lib/data/customer"

const PROVINCES = [
  { code: "np-p1", name: "Koshi" },
  { code: "np-p2", name: "Madhesh" },
  { code: "np-p3", name: "Bagmati" },
  { code: "np-p4", name: "Gandaki" },
  { code: "np-p5", name: "Lumbini" },
  { code: "np-p6", name: "Karnali" },
  { code: "np-p7", name: "Sudurpashchim" },
]

function Input({ label, name, defaultValue, ...rest }: { label: string; name: string; defaultValue?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-2 text-sm font-semibold">
      {label}
      <input className="input font-normal" name={name} defaultValue={defaultValue} {...rest} />
    </label>
  )
}

/**
 * Nepal address. District and municipality are free text for now; Phase 5
 * replaces them with linked selects from the seeded district list.
 */
export function AddressForm() {
  const [state, action, pending] = useActionState(addAddress, {})
  const f = state.fields ?? {}
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      {state.error && (
        <p role="alert" className="border-l-2 border-error pl-3 text-sm text-error">
          {state.error}
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <Input label="First name" name="first_name" autoComplete="given-name" defaultValue={f.first_name} required />
        <Input label="Last name" name="last_name" autoComplete="family-name" defaultValue={f.last_name} required />
      </div>
      <Input label="Mobile" name="phone" type="tel" autoComplete="tel-national" placeholder="98XXXXXXXX" defaultValue={f.phone} required />
      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Province
          <select name="province" className="input font-normal" defaultValue={f.province ?? "np-p3"} required>
            {PROVINCES.map((province) => (
              <option key={province.code} value={province.code}>
                {province.name}
              </option>
            ))}
          </select>
        </label>
        <Input label="District" name="district" defaultValue={f.district} placeholder="e.g. Lalitpur" required />
      </div>
      <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
        <Input label="Municipality" name="city" defaultValue={f.city} placeholder="e.g. Lalitpur Metropolitan City" required />
        <Input label="Ward" name="ward" type="number" inputMode="numeric" min={1} max={35} defaultValue={f.ward} required />
      </div>
      <Input label="Street, tole or landmark" name="address_1" autoComplete="address-line1" defaultValue={f.address_1} required />
      <Input label="More directions (optional)" name="address_2" autoComplete="address-line2" defaultValue={f.address_2} />
      <button type="submit" className="btn btn-primary self-start" disabled={pending}>
        {pending ? <span className="busy-bar" aria-label="Saving" /> : "Save address"}
      </button>
    </form>
  )
}
