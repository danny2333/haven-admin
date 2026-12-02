// Public-facing basics for havenforwomen.net links
import type { Metadata } from "next"

export const SITE_URL = "https://havenforwomen.net"
export const APP_STORE_URL = "https://apps.apple.com/us/app/haven-for-women/id6775724802"
export const SITE_TAGLINE = "A safe, invite-only space for women to be real."

/** The big branded preview card every shared Haven link uses */
export const OG_CARD = { url: "/og-card", width: 1200, height: 630, alt: "Haven: a safe space for women" }

/** Metadata for a public page: big preview card in iMessage / Instagram / WhatsApp */
export function publicMetadata(title: string, description = SITE_TAGLINE): Metadata {
  return {
    title,
    description,
    manifest: null,
    appleWebApp: null,
    openGraph: { title, description, images: [OG_CARD], siteName: "Haven", type: "website", url: SITE_URL },
    twitter: { card: "summary_large_image", title, description, images: [OG_CARD.url] },
    itunes: { appId: "6775724802" }, // Safari shows a "Get the app" banner
  }
}

// Link-preview bots (iMessage sends a facebookexternalhit/Twitterbot user agent)
export const isPreviewBot = (ua: string | null) =>
  /bot|crawler|spider|facebookexternalhit|facebot|twitterbot|whatsapp|slackbot|telegram|discord|linkedin|embedly|pinterest|skypeuripreview|applebot|redditbot|preview|snapchat|google-structured/i.test(ua || "")
