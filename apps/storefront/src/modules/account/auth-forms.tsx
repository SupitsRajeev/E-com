"use client"

import { useActionState, useState } from "react"
import { type FormState, login, signup } from "@/lib/data/customer"

function Field({ label, name, type = "text", autoComplete, defaultValue, hint, required = true }: {
  label: string
  name: string
  type?: string
  autoComplete?: string
  defaultValue?: string
  hint?: string
  required?: boolean
}) {
  return (
    <label className="flex flex-col gap-2 text-sm font-semibold">
      <span>
        {label}
        {!required && <span className="font-normal text-stone-600"> (optional)</span>}
      </span>
      <input className="input font-normal" name={name} type={type} autoComplete={autoComplete} defaultValue={defaultValue} required={required} />
      {hint && <span className="font-normal text-stone-600">{hint}</span>}
    </label>
  )
}

function Submit({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" className="btn btn-primary w-full" disabled={pending} aria-busy={pending}>
      {pending ? <span className="busy-bar" aria-label="Working" /> : children}
    </button>
  )
}

function ErrorMessage({ state }: { state: FormState }) {
  return state.error ? (
    <p role="alert" className="border-l-2 border-error pl-3 text-sm text-error">
      {state.error}
    </p>
  ) : null
}

export function AuthForms({ next }: { next: string }) {
  const [mode, setMode] = useState<"login" | "signup">("login")
  const [loginState, loginAction, loginPending] = useActionState(login, {})
  const [signupState, signupAction, signupPending] = useActionState(signup, {})

  return (
    <div className="flex w-full max-w-md flex-col gap-8">
      <div role="tablist" aria-label="Account" className="grid grid-cols-2 border border-ink">
        {(["login", "signup"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={mode === tab}
            onClick={() => setMode(tab)}
            className={`label py-3 ${mode === tab ? "bg-ink text-bone" : ""}`}
          >
            {tab === "login" ? "Log in" : "Create account"}
          </button>
        ))}
      </div>

      {mode === "login" ? (
        <form action={loginAction} className="flex flex-col gap-5" noValidate>
          <input type="hidden" name="next" value={next} />
          <ErrorMessage state={loginState} />
          <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={loginState.fields?.email} />
          <Field label="Password" name="password" type="password" autoComplete="current-password" />
          <Submit pending={loginPending}>Log in</Submit>
        </form>
      ) : (
        <form action={signupAction} className="flex flex-col gap-5" noValidate>
          <input type="hidden" name="next" value={next} />
          <ErrorMessage state={signupState} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="First name" name="first_name" autoComplete="given-name" defaultValue={signupState.fields?.first_name} />
            <Field label="Last name" name="last_name" autoComplete="family-name" defaultValue={signupState.fields?.last_name} />
          </div>
          <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={signupState.fields?.email} />
          <Field label="Mobile" name="phone" type="tel" autoComplete="tel-national" defaultValue={signupState.fields?.phone} hint="98XXXXXXXX" required={false} />
          <Field label="Password" name="password" type="password" autoComplete="new-password" hint="At least 8 characters" />
          <Submit pending={signupPending}>Create account</Submit>
          <p className="text-xs text-stone-600">Your guest bag moves to your account automatically.</p>
        </form>
      )}
    </div>
  )
}
