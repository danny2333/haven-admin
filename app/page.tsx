// havenforwomen.net -- the public landing page (also the App Store Marketing URL)
import PublicLanding from "@/components/PublicLanding"
import { publicMetadata } from "@/lib/site"

export const metadata = publicMetadata("Haven: a safe space for women 🌸")

export default function Home() {
  return <PublicLanding />
}
