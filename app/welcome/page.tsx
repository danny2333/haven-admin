// havenforwomen.net/welcome: the same public landing page as the homepage
import PublicLanding from "@/components/PublicLanding"
import { publicMetadata } from "@/lib/site"

export const metadata = publicMetadata("Haven: a safe space for women 🌸")

export default function Welcome() {
  return <PublicLanding />
}
