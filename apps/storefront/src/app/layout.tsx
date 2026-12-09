import type { Metadata, Viewport } from "next"
import { Anton, IBM_Plex_Mono, Inter } from "next/font/google"
import { getCart } from "@/lib/data/cart"
import { getAnnouncementBar, getSiteSettings } from "@/lib/data/cms"
import { CartProvider } from "@/modules/cart/cart-context"
import { CartDrawer } from "@/modules/cart/cart-drawer"
import { AnnouncementBarView } from "@/modules/layout/announcement-bar"
import { Footer } from "@/modules/layout/footer"
import { BRAND_NAME, Header } from "@/modules/layout/header"
import "./globals.css"

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" })
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" })
const plexMono = IBM_Plex_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-plex-mono", display: "swap" })

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const brand = settings?.brandName || BRAND_NAME
  return {
    metadataBase: new URL(BASE_URL),
    title: {
      default: settings?.seo?.defaultTitle || `${brand} | Streetwear from Kathmandu`,
      template: settings?.seo?.titleTemplate || `%s | ${brand}`,
    },
    description: settings?.seo?.defaultDescription || "Heavyweight streetwear made in Nepal. Limited drops, delivered across Nepal.",
    openGraph: { siteName: brand, type: "website", locale: "en_NP" },
  }
}

export const viewport: Viewport = { themeColor: "#f2f0eb" }

function activeMessages(bar: Awaited<ReturnType<typeof getAnnouncementBar>>) {
  if (!bar?.enabled) {
    return []
  }
  const now = Date.now()
  return (bar.messages ?? []).filter(
    (message) =>
      (!message.startsAt || new Date(message.startsAt).getTime() <= now) &&
      (!message.endsAt || new Date(message.endsAt).getTime() > now)
  )
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [cart, announcement, settings] = await Promise.all([getCart(), getAnnouncementBar(), getSiteSettings()])
  const messages = activeMessages(announcement)

  return (
    <html lang="en" className={`${anton.variable} ${inter.variable} ${plexMono.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only z-[60] bg-signal px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <CartProvider cart={cart}>
          {messages.length > 0 && <AnnouncementBarView messages={messages} />}
          <Header brand={settings?.brandName || BRAND_NAME} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer settings={settings} />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  )
}
