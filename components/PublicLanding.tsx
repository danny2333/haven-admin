// The public face of havenforwomen.net (also the App Store "Marketing URL").
// Phones opening a Haven share link go straight to the App Store from /app;
// this is what everyone else sees.
import { APP_STORE_URL } from "@/lib/site"
import { C, SiteFonts, SiteFooter, SiteHeader } from "@/components/SiteChrome"

const PINK_WASH =
  "radial-gradient(circle at 12% 12%, #f4a8ca 0%, rgba(244,168,202,0) 45%), radial-gradient(circle at 92% 88%, #c9558d 0%, rgba(201,85,141,0) 48%), #e378ac"

const FEATURES: { title: string; body: string; img: string; alt: string }[] = [
  {
    title: "Peeks",
    body: "Short videos that peek your interest. Record or upload, trim, add text and a song from our licensed library, and share it with the women you follow.",
    img: "/screens/peeks.webp",
    alt: "A Peek playing in Haven with likes, comments and reposts",
  },
  {
    title: "Anon",
    body: "Say it without your name. Ask for advice, vent, or share the 2am thoughts. Other members never see who wrote it, so you can be completely honest.",
    img: "/screens/anon.webp",
    alt: "The Anon tab in Haven with anonymous posts and replies",
  },
  {
    title: "Your space",
    body: "Stories that last a day and Chapters that stay. Moodboards for everything you love, and a journal that only you can read.",
    img: "/screens/profile.webp",
    alt: "A Haven profile with stories, posts and follower counts",
  },
]

const MORE = [
  ["Circles", "Small groups around what you care about. Public, or private and invite-only."],
  ["Stories", "Share your day with everyone, or only your private list."],
  ["Messages", "Talk one-on-one, send voice notes, and reply to stories."],
  ["Journal", "Check in with yourself. Private, always, with a gentle reflection back."],
  ["Moodboards", "Save the posts that inspire you, alone or with a friend."],
  ["Invite-only", "Every member is invited by someone already here."],
]

const SAFETY = [
  ["Invite-only, 18+", "No strangers wandering in. Every new member is vouched for by someone on Haven."],
  ["Reports reviewed within 24 hours", "Report any post, Peek, story, comment or person in a couple of taps."],
  ["You decide who sees what", "Friends-only posts, private story lists, private circles, blocking."],
  ["Your data isn't for sale", "No ads, no selling your information. Delete your account and everything you made, any time."],
]

export default function PublicLanding() {
  return (
    <div className="site" style={{ background: C.blush }}>
      <SiteFonts />
      <style>{`
        .hero { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 40px; align-items: center; max-width: 1120px; margin: 0 auto; padding: 24px 20px 72px; }
        .row { display: grid; grid-template-columns: 1fr 1fr; gap: 56px; align-items: center; }
        .row.flip .row-img { order: 2; }
        .grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
        .grid2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px; }
        @media (max-width: 860px) {
          .hero { grid-template-columns: 1fr; text-align: center; padding-bottom: 56px; }
          .hero-cta { justify-content: center; }
          .row, .row.flip { grid-template-columns: 1fr; gap: 26px; text-align: center; }
          .row.flip .row-img { order: 0; }
          .grid3 { grid-template-columns: 1fr 1fr; }
        }
        @media (max-width: 520px) { .grid3, .grid2 { grid-template-columns: 1fr; } }
      `}</style>

      {/* ── Hero ── */}
      <section style={{ background: PINK_WASH, color: "#fff" }}>
        <SiteHeader light />
        <div className="hero">
          <div>
            <h1 style={{ margin: 0, fontSize: "clamp(44px, 7vw, 76px)", fontWeight: 700, lineHeight: 1.02, letterSpacing: "-0.035em", textWrap: "balance" }}>
              A safe space for women to be real.
            </h1>
            <p style={{ margin: "20px 0 0", fontSize: "clamp(17px, 2vw, 20px)", lineHeight: 1.55, maxWidth: 520, opacity: 0.95, marginInline: "inherit" }}>
              Share your days, post videos, say the hard things anonymously, and find your circle, with women who actually get it.
            </p>
            <div className="hero-cta" style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 30 }}>
              <a href={APP_STORE_URL} style={{ background: "#fff", color: C.deep, fontWeight: 700, fontSize: 17, padding: "15px 28px", borderRadius: 999, textDecoration: "none", boxShadow: "0 12px 30px rgba(122,42,74,0.25)" }}>
                Download on the App Store
              </a>
            </div>
            <p style={{ margin: "16px 0 0", fontSize: 14, opacity: 0.85 }}>Free on iPhone · Invite-only · 18+</p>
          </div>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <img className="float" src="/screens/feed.webp" alt="The Haven feed" width={330} height={717}
              style={{ width: "min(330px, 78vw)", height: "auto", borderRadius: 34, boxShadow: "0 30px 70px rgba(80,20,50,0.35)" }} />
          </div>
        </div>
      </section>

      {/* ── Feature rows ── */}
      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "88px 20px 40px", display: "flex", flexDirection: "column", gap: 96 }}>
        {FEATURES.map((f, i) => (
          <div key={f.title} className={`row${i % 2 ? " flip" : ""}`}>
            <div className="row-img" style={{ display: "flex", justifyContent: "center" }}>
              <img src={f.img} alt={f.alt} width={300} height={652} loading="lazy"
                style={{ width: "min(300px, 72vw)", height: "auto", borderRadius: 30, boxShadow: "0 24px 60px rgba(122,42,74,0.18)" }} />
            </div>
            <div>
              <p style={{ margin: 0, color: C.pink, fontWeight: 700, fontSize: 14, letterSpacing: "0.08em", textTransform: "uppercase" }}>{f.title}</p>
              <h2 style={{ margin: "10px 0 0", fontSize: "clamp(30px, 4vw, 42px)", lineHeight: 1.1, letterSpacing: "-0.03em", color: C.plum, textWrap: "balance" }}>
                {f.title === "Peeks" ? "Videos that peek your interest." : f.title === "Anon" ? "Say it without your name." : "Your space, your way."}
              </h2>
              <p style={{ margin: "16px 0 0", fontSize: 17, lineHeight: 1.65, color: C.ink, maxWidth: 460, marginInline: "inherit" }}>{f.body}</p>
            </div>
          </div>
        ))}
      </section>

      {/* ── Everything else ── */}
      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "56px 20px 88px" }}>
        <h2 style={{ margin: "0 0 28px", fontSize: "clamp(26px, 3.4vw, 34px)", letterSpacing: "-0.03em", color: C.plum, textAlign: "center" }}>And there's more inside</h2>
        <div className="grid3">
          {MORE.map(([t, b]) => (
            <div key={t} style={{ background: "#fff", borderRadius: 20, padding: "22px 22px 20px", border: `1px solid ${C.petal}` }}>
              <div style={{ fontWeight: 700, fontSize: 18, color: C.plum }}>{t}</div>
              <p style={{ margin: "8px 0 0", fontSize: 15, lineHeight: 1.6, color: C.muted }}>{b}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Safety ── */}
      <section style={{ background: C.petal }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", padding: "80px 20px" }}>
          <p style={{ margin: 0, color: C.deep, fontWeight: 700, fontSize: 14, letterSpacing: "0.08em", textTransform: "uppercase", textAlign: "center" }}>Safety</p>
          <h2 style={{ margin: "10px 0 34px", fontSize: "clamp(28px, 3.8vw, 40px)", letterSpacing: "-0.03em", color: C.plum, textAlign: "center", textWrap: "balance" }}>
            Built to feel safe, from the first invite.
          </h2>
          <div className="grid2" style={{ maxWidth: 880, margin: "0 auto" }}>
            {SAFETY.map(([t, b]) => (
              <div key={t} style={{ background: "rgba(255,255,255,0.75)", borderRadius: 20, padding: 22 }}>
                <div style={{ fontWeight: 700, fontSize: 17, color: C.plum }}>{t}</div>
                <p style={{ margin: "6px 0 0", fontSize: 15, lineHeight: 1.6, color: C.ink }}>{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Closing call ── */}
      <section style={{ background: PINK_WASH, color: "#fff", textAlign: "center" }}>
        <div style={{ maxWidth: 720, margin: "0 auto", padding: "80px 20px" }}>
          <h2 style={{ margin: 0, fontSize: "clamp(30px, 4.4vw, 46px)", letterSpacing: "-0.03em", lineHeight: 1.1 }}>Got an invite? Come on in.</h2>
          <p style={{ margin: "14px 0 28px", fontSize: 17, opacity: 0.95 }}>Download Haven and enter the code a friend sent you.</p>
          <a href={APP_STORE_URL} style={{ display: "inline-block", background: "#fff", color: C.deep, fontWeight: 700, fontSize: 17, padding: "15px 28px", borderRadius: 999, textDecoration: "none" }}>
            Download on the App Store
          </a>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
