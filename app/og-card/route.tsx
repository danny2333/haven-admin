// The link-preview picture for Haven links (havenforwomen.net, /app, invites):
// a 1200x630 card iMessage / Instagram / WhatsApp show large above the link.
import { ImageResponse } from "next/og"

export const runtime = "edge"

const PINK = "#e378ac"
const DEEP = "#7a2a4a"

const Bubble = ({ text, mine = false }: { text: string; mine?: boolean }) => (
  <div
    style={{
      display: "flex",
      alignSelf: mine ? "flex-end" : "flex-start",
      maxWidth: 330,
      padding: "18px 24px",
      borderRadius: 30,
      borderBottomRightRadius: mine ? 8 : 30,
      borderBottomLeftRadius: mine ? 30 : 8,
      background: mine ? "#ffffff" : "rgba(255,255,255,0.22)",
      color: mine ? DEEP : "#ffffff",
      fontSize: 27,
      lineHeight: 1.3,
      fontFamily: "Poppins Medium",
      boxShadow: mine ? "0 12px 30px rgba(122,42,74,0.25)" : "none",
    }}
  >
    {text}
  </div>
)

export async function GET() {
  const [bold, medium] = await Promise.all([
    fetch(new URL("./Poppins-Bold.ttf", import.meta.url)).then(r => r.arrayBuffer()),
    fetch(new URL("./Poppins-Medium.ttf", import.meta.url)).then(r => r.arrayBuffer()),
  ])

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: PINK,
          backgroundImage:
            "radial-gradient(circle at 12% 18%, #f4a8ca 0%, rgba(244,168,202,0) 42%), radial-gradient(circle at 92% 90%, #c9558d 0%, rgba(201,85,141,0) 45%)",
          padding: "70px 80px",
          fontFamily: "Poppins Bold",
        }}
      >
        {/* left: the brand + the promise */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 620 }}>
          <div style={{ display: "flex", fontSize: 150, color: "#ffffff", letterSpacing: -5, lineHeight: 1 }}>haven</div>
          <div style={{ display: "flex", marginTop: 26, fontSize: 50, lineHeight: 1.15, color: "#ffffff", letterSpacing: -1 }}>
            A safe space for women to be real.
          </div>
          <div style={{ display: "flex", marginTop: 34 }}>
            <div
              style={{
                display: "flex",
                padding: "14px 26px",
                borderRadius: 999,
                background: "#ffffff",
                color: DEEP,
                fontSize: 26,
              }}
            >
              Invite-only · Free on the App Store
            </div>
          </div>
        </div>

        {/* right: a glimpse of the conversations inside */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 18, flex: 1, paddingLeft: 30 }}>
          <Bubble text="anyone else feel like this lately?" />
          <Bubble text="same. you're not alone 💗" mine />
          <Bubble text="this app feels like a big sister" />
          <Bubble text="proud of you for posting" mine />
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Poppins Bold", data: bold, weight: 700, style: "normal" },
        { name: "Poppins Medium", data: medium, weight: 500, style: "normal" },
      ],
      emoji: "twemoji",
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800, immutable" },
    }
  )
}
