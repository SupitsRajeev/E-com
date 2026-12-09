import type { PayloadRequest } from 'payload'

/**
 * Tells the storefront to refresh cached pages after content changes. Tags
 * match the storefront's fetch cache tags (Phase 4). Never throws: a failed
 * revalidation only delays the update until the cache expires.
 */
export async function revalidateStorefront(tags: string[], req: PayloadRequest): Promise<void> {
  const url = process.env.STOREFRONT_REVALIDATE_URL
  const secret = process.env.REVALIDATE_SECRET
  if (!url || !secret) {
    return
  }
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-revalidate-secret': secret },
      body: JSON.stringify({ tags }),
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) {
      req.payload.logger.warn(`Storefront revalidation returned ${response.status} for ${tags.join(', ')}`)
    }
  } catch (error) {
    req.payload.logger.warn(`Storefront revalidation failed: ${String(error)}`)
  }
}
