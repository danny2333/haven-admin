// havenforwomen.net/support -- the App Store "Support URL"
import Link from "next/link"
import { publicMetadata } from "@/lib/site"
import { C, SUPPORT_EMAIL, SiteFonts, SiteFooter, SiteHeader } from "@/components/SiteChrome"

export const metadata = publicMetadata("Haven Support", "Help with your Haven account, safety, privacy and more.")

const mail = (subject: string) => `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`

const TOPICS: { title: string; items: [string, string][] }[] = [
  {
    title: "Getting started",
    items: [
      ["How do I join Haven?", "Haven is invite-only. Ask a friend who's already on Haven to send you one of their invite codes, then download the app and enter it when you sign up. You need to be 18 or older."],
      ["I don't know anyone on Haven yet.", "Email us and tell us a little about yourself. We sometimes share invites with people who'd be a good fit."],
      ["Can I log in with my username?", "Yes. You can log in with either your username or your email address."],
      ["I forgot my password.", "On the login screen, tap \"Forgot password?\" and we'll email you a link to set a new one. Check your spam folder if it doesn't arrive within a few minutes."],
    ],
  },
  {
    title: "Using Haven",
    items: [
      ["What are Peeks?", "Peeks are short videos, up to 90 seconds. Record or upload clips, trim them, add text and a song from Haven's sound library, then post them to your followers."],
      ["Who can see my stories?", "When you post a story you choose who sees it: everyone on Haven, or only the people on your private list. After 24 hours it moves to your private archive, which only you can see, unless you add it to a Chapter on your profile."],
      ["Is Anon really anonymous?", "Other members never see who wrote an Anon post or reply. Haven keeps that link privately and only uses it for safety and moderation, for example if a post breaks our rules."],
      ["I'm not getting notifications.", "Open your iPhone's Settings, tap Haven, then Notifications, and turn on Allow Notifications. Then close Haven completely and open it again."],
    ],
  },
  {
    title: "Safety",
    items: [
      ["How do I report a post or a person?", "Tap the ••• on any post, Peek, story, comment, message or profile and choose Report. Our team reviews every report within 24 hours. You can also email us."],
      ["How do I block someone?", "Open their profile, tap ••• and choose Block. You won't see each other's posts anymore, and they aren't told that you blocked them. You can unblock them the same way."],
      ["Someone is in danger.", "Haven isn't an emergency or crisis service. If you or someone else is in immediate danger, call your local emergency number. You can also reach a crisis line any time: US & Canada 988 · UK & Ireland Samaritans 116 123 · Australia Lifeline 13 11 14 · New Zealand 1737."],
    ],
  },
  {
    title: "Your account & privacy",
    items: [
      ["How do I delete my account?", "In Haven, go to your profile, tap Edit Profile, scroll down and tap Delete Account. This permanently deletes your profile and everything you've made: posts, Peeks, stories, comments, messages, and your journal. It can't be undone."],
      ["Can I get a copy of my data?", "Yes. Email us from the address on your account and we'll send it to you within 30 days."],
      ["How is my information used?", "We use it only to run Haven and keep it safe. We never sell it or use it for ads. Read the full Privacy Policy for details."],
    ],
  },
]

export default function Support() {
  return (
    <div className="site" style={{ background: C.blush, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <SiteFonts />
      <style>{`
        .faq details { background: #fff; border: 1px solid ${C.petal}; border-radius: 16px; padding: 0 20px; }
        .faq details + details { margin-top: 10px; }
        .faq summary { cursor: pointer; list-style: none; padding: 18px 28px 18px 0; font-weight: 600; font-size: 16.5px; color: ${C.plum}; position: relative; }
        .faq summary::-webkit-details-marker { display: none; }
        .faq summary::after { content: "+"; position: absolute; right: 0; top: 50%; transform: translateY(-50%); font-size: 24px; font-weight: 500; color: ${C.pink}; transition: transform .2s; }
        .faq details[open] summary::after { transform: translateY(-50%) rotate(45deg); }
        .faq details p { margin: 0 0 18px; font-size: 15.5px; line-height: 1.7; color: ${C.ink}; max-width: 640px; }
        .contact { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
        @media (max-width: 760px) { .contact { grid-template-columns: 1fr; } }
      `}</style>

      <SiteHeader />

      <main style={{ flex: 1, maxWidth: 860, width: "100%", margin: "0 auto", padding: "24px 20px 80px" }}>
        <h1 style={{ margin: 0, fontSize: "clamp(36px, 6vw, 54px)", letterSpacing: "-0.035em", lineHeight: 1.05, color: C.plum }}>How can we help?</h1>
        <p style={{ margin: "14px 0 32px", fontSize: 18, lineHeight: 1.6, color: C.muted, maxWidth: 560 }}>
          Answers to the most common questions are below. If you can't find what you need, write to us. A real person reads every message.
        </p>

        <div className="contact">
          {[
            ["Get help", "Account, login or app problems", "Haven support request"],
            ["Report a safety issue", "Harassment, a post, or a person", "Safety report"],
            ["Privacy & data", "Copies, corrections, deletion", "Privacy request"],
          ].map(([t, sub, subject]) => (
            <a key={t} href={mail(subject)} style={{ display: "block", background: C.pink, color: "#fff", borderRadius: 18, padding: "18px 20px", textDecoration: "none", boxShadow: "0 10px 24px rgba(227,120,172,0.28)" }}>
              <div style={{ fontWeight: 700, fontSize: 17 }}>{t}</div>
              <div style={{ fontSize: 14, opacity: 0.92, marginTop: 3 }}>{sub}</div>
            </a>
          ))}
        </div>
        <p style={{ margin: "14px 0 0", fontSize: 14, color: C.muted }}>
          Or email <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: C.deep, fontWeight: 600 }}>{SUPPORT_EMAIL}</a>. We usually reply within 2 days.
        </p>

        <div className="faq" style={{ marginTop: 52, display: "flex", flexDirection: "column", gap: 40 }}>
          {TOPICS.map(topic => (
            <section key={topic.title}>
              <h2 style={{ margin: "0 0 14px", fontSize: 22, letterSpacing: "-0.02em", color: C.plum }}>{topic.title}</h2>
              {topic.items.map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </section>
          ))}
        </div>

        <p style={{ marginTop: 48, fontSize: 15, color: C.muted }}>
          More: <Link href="/terms" style={{ color: C.deep, fontWeight: 600 }}>Terms of Service</Link> ·{" "}
          <Link href="/privacy" style={{ color: C.deep, fontWeight: 600 }}>Privacy Policy</Link>
        </p>
      </main>

      <SiteFooter />
    </div>
  )
}
