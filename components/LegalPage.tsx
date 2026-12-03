// A plain, readable legal page for havenforwomen.net (/terms, /privacy),
// with the same header + footer as the rest of the public site
import Link from "next/link"
import { C, SiteFonts, SiteFooter, SiteHeader } from "@/components/SiteChrome"

export default function LegalPage({ title, updated, intro, sections, other }: {
  title: string
  updated: string
  intro?: string
  sections: [string, string][]
  other: { href: string; label: string }
}) {
  return (
    <div className="site" style={{ background: C.blush, minHeight: "100vh" }}>
      <SiteFonts />
      <SiteHeader />
      <main style={{ maxWidth: 720, margin: "0 auto", padding: "16px 20px 80px", color: C.plum }}>
        <h1 style={{ fontSize: "clamp(32px, 5vw, 42px)", lineHeight: 1.1, margin: "12px 0 6px", letterSpacing: "-0.03em" }}>{title}</h1>
        <p style={{ color: C.muted, margin: "0 0 28px", fontSize: 14 }}>Last updated {updated}</p>
        {intro && <p style={{ fontSize: 16.5, lineHeight: 1.7, margin: "0 0 32px", color: C.ink }}>{intro}</p>}
        {sections.map(([heading, body]) => (
          <section key={heading} style={{ marginBottom: 28 }}>
            <h2 style={{ fontSize: 19, margin: "0 0 8px", color: "#c2477f", letterSpacing: "-0.01em" }}>{heading}</h2>
            {body.split("\n\n").map((para, i) => (
              <p key={i} style={{ fontSize: 15.5, lineHeight: 1.75, margin: "0 0 10px", whiteSpace: "pre-line", color: C.ink }}>{para}</p>
            ))}
          </section>
        ))}
        <p style={{ marginTop: 40, fontSize: 14, color: C.muted }}>
          See also: <Link href={other.href} style={{ color: C.deep, fontWeight: 700 }}>{other.label}</Link> ·{" "}
          <Link href="/support" style={{ color: C.deep, fontWeight: 700 }}>Support</Link>
        </p>
      </main>
      <SiteFooter />
    </div>
  )
}
