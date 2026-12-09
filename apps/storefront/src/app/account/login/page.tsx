import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getCustomer } from "@/lib/data/customer"
import { AuthForms } from "@/modules/account/auth-forms"

export const metadata: Metadata = { title: "Log in", robots: { index: false } }

export default async function LoginPage({ searchParams }: PageProps<"/account/login">) {
  const { next } = await searchParams
  const target = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/account"
  if (await getCustomer()) {
    redirect(target)
  }
  return (
    <div className="page-x flex flex-col gap-10 pt-10 lg:pt-16">
      <h1 className="display text-[56px] md:text-[104px]">Account</h1>
      <AuthForms next={target} />
    </div>
  )
}
