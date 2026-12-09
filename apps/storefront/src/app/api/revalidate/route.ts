import { revalidateTag } from "next/cache"
import { timingSafeEqual } from "node:crypto"
import { NextResponse } from "next/server"

const ALLOWED_TAG = /^[a-z0-9:_-]{1,100}$/

function secretMatches(given: string | null): boolean {
  const expected = process.env.REVALIDATE_SECRET
  if (!expected || !given) {
    return false
  }
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

/** Called by the CMS (and later Medusa subscribers) after content changes. */
export async function POST(request: Request) {
  if (!secretMatches(request.headers.get("x-revalidate-secret"))) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
  }
  const body = (await request.json().catch(() => null)) as { tags?: unknown } | null
  const tags = Array.isArray(body?.tags) ? body.tags.filter((tag): tag is string => typeof tag === "string" && ALLOWED_TAG.test(tag)) : []
  if (tags.length === 0) {
    return NextResponse.json({ message: "No valid tags" }, { status: 400 })
  }
  for (const tag of tags.slice(0, 20)) {
    revalidateTag(tag, "max")
  }
  return NextResponse.json({ revalidated: tags })
}
