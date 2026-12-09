import "server-only"
import Medusa from "@medusajs/js-sdk"

export const MEDUSA_BACKEND_URL = process.env.MEDUSA_BACKEND_URL || "http://localhost:9000"
export const CMS_URL = process.env.NEXT_PUBLIC_CMS_URL || "http://localhost:3000"

/**
 * Server-side Medusa client. Every store call runs on the Next.js server, so
 * the browser never talks to Medusa directly and customer tokens stay in
 * httpOnly cookies (passed per call, never stored by the SDK).
 */
export const sdk = new Medusa({
  baseUrl: MEDUSA_BACKEND_URL,
  publishableKey: process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY,
  debug: process.env.NODE_ENV === "development" && process.env.MEDUSA_SDK_DEBUG === "true",
  auth: { type: "jwt", jwtTokenStorageMethod: "nostore" },
})
