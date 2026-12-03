import LegalPage from "@/components/LegalPage"
import { LEGAL_UPDATED, TERMS_SECTIONS } from "@/lib/legal"
import { publicMetadata } from "@/lib/site"

export const metadata = publicMetadata("Terms of Service · Haven")

export default function Terms() {
  return <LegalPage title="Terms of Service" updated={LEGAL_UPDATED} sections={TERMS_SECTIONS} other={{ href: "/privacy", label: "Privacy Policy" }} />
}
