// Public page behind the "Verify my email" button in Haven's signup email.
// Hands the one-time link to the Haven app, which verifies and carries on.
// "Verify here instead" (computer / other device) verifies on this page.
import type { Metadata } from "next"
import VerifyClient from "./VerifyClient"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Verify your email · Haven",
  description: "Confirming your Haven account.",
  manifest: null,
  appleWebApp: null,
  robots: { index: false, follow: false },
}

export default function VerifyPage({ searchParams }: { searchParams: { token_hash?: string; type?: string } }) {
  const tokenHash = typeof searchParams.token_hash === "string" ? searchParams.token_hash : ""
  const type = searchParams.type === "email" ? "email" : "signup"
  return <VerifyClient tokenHash={tokenHash} type={type} />
}
