import type { Metadata } from "next"
import { getCustomer } from "@/lib/data/customer"
import { ProfileForm } from "@/modules/account/profile-form"

export const metadata: Metadata = { title: "Profile", robots: { index: false } }

export default async function ProfilePage() {
  const customer = await getCustomer()
  return customer ? <ProfileForm customer={customer} /> : null
}
