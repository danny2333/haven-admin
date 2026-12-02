// The public face of havenforwomen.net: what someone sees if they open a
// Haven link on a computer (phones go straight to the App Store from /app).
import { APP_STORE_URL } from "@/lib/site"

export default function PublicLanding() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 22,
        padding: "48px max(5vw, 20px)",
        background: "#e378ac",
        backgroundImage: "radial-gradient(circle at 15% 15%, #f4a8ca 0%, rgba(244,168,202,0) 45%), radial-gradient(circle at 90% 90%, #c9558d 0%, rgba(201,85,141,0) 45%)",
        color: "#fff",
        fontFamily: "Poppins, ui-sans-serif, system-ui, -apple-system, sans-serif",
        textAlign: "center",
      }}
    >
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;700&display=swap" />
      <h1 style={{ margin: 0, fontSize: "clamp(64px, 14vw, 120px)", fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1 }}>haven</h1>
      <p style={{ margin: 0, maxWidth: 520, fontSize: "clamp(20px, 3.4vw, 28px)", fontWeight: 500, lineHeight: 1.3 }}>
        A safe, invite-only space for women to be real.
      </p>
      <a
        href={APP_STORE_URL}
        style={{ marginTop: 10, background: "#fff", color: "#7a2a4a", fontWeight: 700, fontSize: 18, padding: "16px 30px", borderRadius: 999, textDecoration: "none", boxShadow: "0 12px 30px rgba(122,42,74,0.25)" }}
      >
        Get Haven on the App Store
      </a>
      <p style={{ margin: 0, fontSize: 14, opacity: 0.85 }}>Free on iPhone · Invite-only</p>
      <a href="/login" style={{ position: "fixed", bottom: 16, right: 18, fontSize: 12, color: "rgba(255,255,255,0.6)", textDecoration: "none" }}>Team</a>
    </main>
  )
}
