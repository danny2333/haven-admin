// havenforwomen.net for anyone not signed in to admin (middleware rewrites "/" here)
import PublicLanding from "@/components/PublicLanding"
import { publicMetadata } from "@/lib/site"

export const metadata = publicMetadata("Haven: a safe space for women 🌸")

export default function Welcome() {
  return <PublicLanding />
}
