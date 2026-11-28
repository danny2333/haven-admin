// Public profile preview: /u/username (shared from Haven to Instagram).
// Photo, name, bio and her 3 latest public posts. Never anon, friends-only,
// archived posts, counts, location or anything else.
import type { Metadata } from "next"
import { AppButtons, Footer, PublicShell, Wordmark } from "@/components/PublicShell"
import { getLatestPublicPosts, getPublicProfile, thumb } from "@/lib/publicShare"

export const dynamic = "force-dynamic"

const nameOf = (p: { display_name: string | null; username: string }) => p.display_name?.trim() || p.username

export async function generateMetadata({ params }: { params: { username: string } }): Promise<Metadata> {
  const profile = await getPublicProfile(params.username)
  const title = profile ? `${nameOf(profile)} is on haven 🌸` : "haven 🌸"
  const description = "A safe, invite-only space for women."
  const image = profile?.avatar_url ? thumb(profile.avatar_url, 600) : "/icon-512"
  return {
    title, description, manifest: null, appleWebApp: null,
    openGraph: { title, description, images: [{ url: image }], siteName: "haven" },
    twitter: { card: "summary", title, description },
    robots: { index: false, follow: false },
  }
}

export default async function ProfilePreview({ params }: { params: { username: string } }) {
  const profile = await getPublicProfile(params.username)

  if (!profile) {
    return (
      <PublicShell>
        <div className="w-20 h-20 rounded-full bg-[#f6d3e4] flex items-center justify-center text-4xl mb-5" aria-hidden="true">🌸</div>
        <h1 className="text-2xl font-black mb-3">This profile isn&apos;t available</h1>
        <p className="text-[#6b5560] mb-2">It may be private or no longer on <Wordmark />.</p>
        <AppButtons openHref="haven://" openLabel={<>Open <Wordmark /></>} />
        <Footer />
      </PublicShell>
    )
  }

  const posts = await getLatestPublicPosts(profile.id, 3)

  return (
    <PublicShell>
      {profile.avatar_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumb(profile.avatar_url, 300)} alt="" className="w-28 h-28 rounded-full object-cover border-[5px] border-white shadow-[0_10px_30px_rgba(192,84,122,0.3)] mb-4" />
      ) : (
        <div className="w-28 h-28 rounded-full bg-gradient-to-br from-[#e7a6c6] to-[#b8668f] border-[5px] border-white mb-4" aria-hidden="true" />
      )}
      <h1 className="text-4xl leading-tight mb-1 [text-wrap:balance]" style={{ fontFamily: "Fraunces, Georgia, serif", fontStyle: "italic", fontWeight: 600 }}>
        {nameOf(profile)}
      </h1>
      <p className="text-[#c0547a] text-sm font-bold mb-3">{profile.username}</p>
      {profile.bio && (
        <p className="text-[#5b4450] text-[15px] leading-relaxed max-w-[32ch] mb-6" style={{ fontFamily: "Lora, Georgia, serif" }}>
          {profile.bio}
        </p>
      )}

      {posts.length > 0 && (
        <>
          <p className="text-[#c0547a] text-[11px] font-extrabold uppercase tracking-[0.16em] mb-3">
            her latest on <Wordmark className="normal-case tracking-normal" />
          </p>
          <div className="grid grid-cols-3 gap-2 w-full">
            {posts.map(p => (
              <div key={p.id} className="aspect-[3/4] rounded-2xl overflow-hidden border-[3px] border-white bg-white shadow-[0_8px_20px_rgba(192,84,122,0.18)] flex items-center justify-center">
                {p.kind === "photo" && p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumb(p.image, 400)} alt="" className="w-full h-full object-cover" />
                ) : (
                  <p className="p-2 text-[12px] leading-snug text-[#2a1620] line-clamp-6" style={{ fontFamily: "Fraunces, Georgia, serif", fontStyle: "italic" }}>
                    {p.text}
                  </p>
                )}
              </div>
            ))}
          </div>
          <p className="text-xs text-[#8a7480] mt-3">Join to see more of her posts</p>
        </>
      )}

      <AppButtons openHref={`haven://u/${profile.username}`} openLabel={<>Follow her on <Wordmark /></>} />
      <Footer />
    </PublicShell>
  )
}
