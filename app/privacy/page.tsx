import LegalPage from "@/components/LegalPage"
import { LEGAL_UPDATED, PRIVACY_SECTIONS } from "@/lib/legal"
import { publicMetadata } from "@/lib/site"

export const metadata = publicMetadata("Privacy Policy · Haven")

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated={LEGAL_UPDATED}
      intro="Haven is built to be a safe place, and that includes how we handle your information. In short: we collect what's needed to run Haven, we never sell it or use it for ads, and you can delete your account and everything you made at any time."
      sections={PRIVACY_SECTIONS}
      other={{ href: "/terms", label: "Terms of Service" }}
    />
  )
}
