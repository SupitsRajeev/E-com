import type { NextConfig } from "next"

const isDev = process.env.NODE_ENV !== "production"

/** Hosts that serve product and editorial images (Medusa files, S3/R2, CMS). */
function imageHosts() {
  const urls = [
    process.env.MEDUSA_BACKEND_URL,
    process.env.NEXT_PUBLIC_CMS_URL,
    process.env.MEDIA_PUBLIC_URL,
  ].filter((value): value is string => Boolean(value))

  return urls.map((value) => {
    const url = new URL(value)
    return {
      protocol: url.protocol.replace(":", "") as "http" | "https",
      hostname: url.hostname,
      port: url.port,
    }
  })
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: imageHosts(),
    // Local development serves images from localhost, which Next 16 blocks
    // by default. Production images come from public hosts.
    dangerouslyAllowLocalIP: isDev,
    formats: ["image/avif", "image/webp"],
  },
}

export default nextConfig
