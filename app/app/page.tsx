// havenforwomen.net/app -- the link to share instead of the raw App Store link.
// Preview bots get our own big branded card; people on a phone go straight to
// the App Store; on a computer they see the landing page with the button.
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import PublicLanding from "@/components/PublicLanding"
import { APP_STORE_URL, isPreviewBot, publicMetadata } from "@/lib/site"

export const dynamic = "force-dynamic"
export const metadata = publicMetadata("Haven: a safe space for women 🌸")

export default function AppLink() {
  const ua = headers().get("user-agent")
  if (!isPreviewBot(ua) && /iphone|ipad|ipod|android|mobile/i.test(ua || "")) redirect(APP_STORE_URL)
  return <PublicLanding />
}
