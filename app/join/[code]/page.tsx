// Public invite landing page: /join/CODE
// Shared in invite messages. With Haven installed, "Open Haven" jumps into the
// app with the code already filled in (haven://join/CODE). Without it, the
// App Store button and a copyable code are right there.
import type { Metadata } from "next"
import { OG_CARD } from "@/lib/site"
import { supabase } from "@/lib/supabase"
import CopyCodeButton from "./CopyCodeButton"

export const dynamic = "force-dynamic"

const APP_STORE_URL = "https://apps.apple.com/us/app/haven-for-women/id6775724802"
const CODE_RE = /^[A-Z0-9]{4}-?[A-Z0-9]{4}$/

type Invite = {
  code: string
  status: "valid" | "used" | "expired" | "missing"
  inviter: { username: string; display_name: string | null; avatar_url: string | null } | null
}

async function loadInvite(raw: string): Promise<Invite> {
  const code = decodeURIComponent(raw || "").trim().toUpperCase()
  if (!CODE_RE.test(code)) return { code, status: "missing", inviter: null }
  const { data } = await supabase
    .from("invite_codes")
    .select("code, used_by, used_at, expires_at, created_by")
    .eq("code", code)
    .maybeSingle()
  if (!data) return { code, status: "missing", inviter: null }

  let inviter: Invite["inviter"] = null
  if (data.created_by) {
    const { data: p } = await supabase
      .from("profiles")
      .select("username, display_name, avatar_url, banned")
      .eq("id", data.created_by)
      .maybeSingle()
    if (p && !p.banned) inviter = { username: p.username, display_name: p.display_name, avatar_url: p.avatar_url }
  }

  const used = !!(data.used_by || data.used_at)
  const expired = !!(data.expires_at && new Date(data.expires_at) < new Date())
  return { code: data.code, status: used ? "used" : expired ? "expired" : "valid", inviter }
}

const nameOf = (i: Invite["inviter"]) => i?.display_name?.trim() || (i ? `@${i.username}` : "A friend")

export async function generateMetadata({ params }: { params: { code: string } }): Promise<Metadata> {
  const invite = await loadInvite(params.code)
  const who = nameOf(invite.inviter)
  const title = invite.status === "valid" ? `${who} invited you to Haven 🌸` : "Haven 🌸"
  const description = "A safe, invite-only space for women to be real."
  return {
    title,
    description,
    manifest: null,
    appleWebApp: null,
    openGraph: { title, description, images: [OG_CARD], siteName: "Haven" },
    twitter: { card: "summary_large_image", title, description, images: [OG_CARD.url] },
    robots: { index: false, follow: false },
  }
}

export default async function JoinPage({ params }: { params: { code: string } }) {
  const invite = await loadInvite(params.code)
  const who = nameOf(invite.inviter)
  const valid = invite.status === "valid"

  return (
    <main className="min-h-[100dvh] w-full bg-[#fdf6f9] text-[#2a1620] flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-sm flex flex-col items-center text-center">
        {invite.inviter?.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={invite.inviter.avatar_url} alt="" className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-md mb-5" />
        ) : (
          <div className="w-20 h-20 rounded-full bg-[#f6d3e4] flex items-center justify-center text-4xl mb-5" aria-hidden="true">🌸</div>
        )}

        {valid ? (
          <>
            <p className="text-[#c0547a] text-xs font-bold uppercase tracking-[0.18em] mb-2">You&apos;re invited</p>
            <h1 className="text-3xl font-black leading-tight mb-3 [text-wrap:balance]">
              {who} invited you to Haven
            </h1>
            <p className="text-[#6b5560] text-base leading-relaxed mb-8 max-w-[30ch]">
              A safe, invite-only space for women to be real. Welcome in 🌸
            </p>

            <a
              href={`haven://join/${invite.code}`}
              className="w-full h-14 rounded-2xl bg-[#e378ac] text-white text-base font-extrabold flex items-center justify-center shadow-[0_8px_24px_rgba(227,120,172,0.35)] active:scale-[0.98] transition"
            >
              Open Haven &amp; join
            </a>
            <p className="text-[#8a7480] text-xs mt-2 mb-6">Your invite is filled in for you</p>

            <div className="w-full rounded-2xl bg-white border border-[#f1dbe6] p-4 flex flex-col gap-3">
              <p className="text-sm font-bold">Don&apos;t have Haven yet?</p>
              <a
                href={APP_STORE_URL}
                className="w-full h-12 rounded-xl bg-[#2a1620] text-white text-sm font-bold flex items-center justify-center"
              >
                Download on the App Store
              </a>
              <p className="text-xs text-[#8a7480] leading-relaxed">
                After it downloads, come back to this message and tap the link again. Or enter this code in the app:
              </p>
              <CopyCodeButton code={invite.code} />
            </div>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-black leading-tight mb-3">
              {invite.status === "used" ? "This invite has already been used" : invite.status === "expired" ? "This invite has expired" : "This invite link isn't valid"}
            </h1>
            <p className="text-[#6b5560] text-base leading-relaxed mb-8">
              Ask {invite.inviter ? who : "your friend"} for a new invite, or download Haven and request one from the app.
            </p>
            <a
              href={APP_STORE_URL}
              className="w-full h-14 rounded-2xl bg-[#e378ac] text-white text-base font-extrabold flex items-center justify-center"
            >
              Get Haven
            </a>
          </>
        )}

        <p className="text-[#b39aa7] text-xs mt-10">haven · for women, invite-only</p>
      </div>
    </main>
  )
}
