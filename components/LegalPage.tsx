// A plain, readable legal page for havenforwomen.net (/terms, /privacy)
import Link from "next/link"

export default function LegalPage({ title, updated, intro, sections, other }: {
  title: string
  updated: string
  intro?: string
  sections: [string, string][]
  other: { href: string; label: string }
}) {
  return (
    <main style={{ minHeight: "100vh", background: "#fff8fb", color: "#2b1222", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "48px 20px 80px" }}>
        <Link href="/" style={{ color: "#e378ac", fontWeight: 800, fontSize: 28, textDecoration: "none", letterSpacing: -1 }}>haven</Link>
        <h1 style={{ fontSize: 34, lineHeight: 1.15, margin: "28px 0 6px", letterSpacing: -0.8 }}>{title}</h1>
        <p style={{ color: "#8a6a7a", margin: "0 0 28px", fontSize: 14 }}>Last updated {updated}</p>
        {intro && <p style={{ fontSize: 16, lineHeight: 1.7, margin: "0 0 28px" }}>{intro}</p>}
        {sections.map(([heading, body]) => (
          <section key={heading} style={{ marginBottom: 28 }}>
            <h2 style={{ fontSize: 19, margin: "0 0 8px", color: "#c2477f" }}>{heading}</h2>
            {body.split("\n\n").map((para, i) => (
              <p key={i} style={{ fontSize: 15.5, lineHeight: 1.7, margin: "0 0 10px", whiteSpace: "pre-line" }}>{para}</p>
            ))}
          </section>
        ))}
        <p style={{ marginTop: 40, fontSize: 14 }}>
          See also: <Link href={other.href} style={{ color: "#c2477f", fontWeight: 700 }}>{other.label}</Link>
        </p>
      </div>
    </main>
  )
}
