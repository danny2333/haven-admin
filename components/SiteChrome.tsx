// Header + footer shared by Haven's public pages (landing, support, terms, privacy)
import Link from "next/link"
import { APP_STORE_URL } from "@/lib/site"

export const SUPPORT_EMAIL = "havenapp2026@gmail.com"
export const INSTAGRAM_URL = "https://instagram.com/joinhavenapp"

// Brand tokens for the public site
export const C = {
  pink: "#e378ac",
  deep: "#7a2a4a",
  plum: "#2b1222",
  ink: "#3d1a2e",
  muted: "#8a6a7a",
  blush: "#fff6fa",
  petal: "#fde3ee",
}

export function SiteFonts() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700&display=swap" />
      <style>{`
        .site { font-family: Poppins, ui-sans-serif, system-ui, -apple-system, sans-serif; color: ${C.ink}; }
        .site a { -webkit-tap-highlight-color: transparent; }
        .site a:focus-visible, .site summary:focus-visible { outline: 3px solid ${C.pink}; outline-offset: 3px; border-radius: 8px; }
        .nav-links { display: flex; gap: 22px; align-items: center; }
        @media (max-width: 640px) { .nav-links .hide-sm { display: none; } }
        @media (prefers-reduced-motion: no-preference) {
          .float { animation: float 6s ease-in-out infinite; }
          @keyframes float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }
        }
      `}</style>
    </>
  )
}

export function SiteHeader({ light = false }: { light?: boolean }) {
  const ink = light ? "#fff" : C.ink
  return (
    <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", maxWidth: 1120, margin: "0 auto", padding: "22px 20px" }}>
      <Link href="/" style={{ color: light ? "#fff" : C.pink, fontWeight: 700, fontSize: 30, letterSpacing: "-0.04em", textDecoration: "none" }}>haven</Link>
      <nav className="nav-links" style={{ fontSize: 15, fontWeight: 600 }}>
        <Link href="/support" className="hide-sm" style={{ color: ink, textDecoration: "none", opacity: 0.9 }}>Support</Link>
        <a href={INSTAGRAM_URL} className="hide-sm" style={{ color: ink, textDecoration: "none", opacity: 0.9 }}>Instagram</a>
        <a href={APP_STORE_URL} style={{ background: light ? "#fff" : C.pink, color: light ? C.deep : "#fff", padding: "10px 18px", borderRadius: 999, textDecoration: "none" }}>Get the app</a>
      </nav>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer style={{ background: C.plum, color: "#f3dce8" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto", padding: "40px 20px", display: "flex", flexWrap: "wrap", gap: 24, alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ color: C.pink, fontWeight: 700, fontSize: 26, letterSpacing: "-0.04em" }}>haven</div>
          <div style={{ fontSize: 13, opacity: 0.7, marginTop: 4 }}>© 2026 Haven Inc. · Made for women, by people who care.</div>
        </div>
        <nav style={{ display: "flex", flexWrap: "wrap", gap: 20, fontSize: 14, fontWeight: 600 }}>
          <Link href="/support" style={{ color: "#f3dce8", textDecoration: "none" }}>Support</Link>
          <Link href="/terms" style={{ color: "#f3dce8", textDecoration: "none" }}>Terms</Link>
          <Link href="/privacy" style={{ color: "#f3dce8", textDecoration: "none" }}>Privacy</Link>
          <a href={INSTAGRAM_URL} style={{ color: "#f3dce8", textDecoration: "none" }}>Instagram</a>
          <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: "#f3dce8", textDecoration: "none" }}>Contact</a>
          <Link href="/login" style={{ color: "rgba(243,220,232,0.45)", textDecoration: "none" }}>Team</Link>
        </nav>
      </div>
    </footer>
  )
}
