import "server-only"
import type { HttpTypes } from "@medusajs/types"
import { sdk } from "../config"

export async function getCollectionByHandle(
  handle: string
): Promise<HttpTypes.StoreCollection | undefined> {
  const { collections } = await sdk.client.fetch<HttpTypes.StoreCollectionListResponse>(
    "/store/collections",
    {
      query: { handle, fields: "id,title,handle,metadata" },
      next: { tags: ["collections"], revalidate: 300 },
      cache: "force-cache",
    }
  )
  return collections[0]
}
