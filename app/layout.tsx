import type { Metadata, Viewport } from "next"
import "./globals.css"
import { OG_CARD, SITE_TAGLINE, SITE_URL } from "@/lib/site"

// Defaults for every page on havenforwomen.net: absolute links for previews,
// and the branded card (admin pages set their own "Haven Admin" title).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Haven",
  description: SITE_TAGLINE,
  openGraph: { title: "Haven: a safe space for women 🌸", description: SITE_TAGLINE, images: [OG_CARD], siteName: "Haven", type: "website" },
  twitter: { card: "summary_large_image", title: "Haven: a safe space for women 🌸", description: SITE_TAGLINE, images: [OG_CARD.url] },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Haven Admin",
    statusBarStyle: "black-translucent",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#e378ac",
  viewportFit: "cover",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="apple-touch-icon" href="/apple-icon" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body>{children}</body>
    </html>
  )
}
