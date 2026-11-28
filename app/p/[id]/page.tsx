// Public post preview: /p/<post id>. Only exists after the post's owner
// shared it out of Haven (posts.shared_externally_at), and never for anon,
// friends-only or archived posts.
import type { Metadata } from "next"
import { AppButtons, Footer, PublicShell, Wordmark } from "@/components/PublicShell"
import { getSharedPost, thumb } from "@/lib/publicShare"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const shared = await getSharedPost(params.id)
  const who = shared ? shared.owner.display_name?.trim() || shared.owner.username : null
  const title = who ? `${who} posted on haven 🌸` : "haven 🌸"
  const description = shared?.post.text?.slice(0, 140) || "A safe, invite-only space for women."
  const image = shared?.post.image ? thumb(shared.post.image, 800) : "/icon-512"
  return {
    title, description, manifest: null, appleWebApp: null,
    openGraph: { title, description, images: [{ url: image }], siteName: "haven" },
    twitter: { card: shared?.post.image ? "summary_large_image" : "summary", title, description },
    robots: { index: false, follow: false },
  }
}

export default async function PostPreview({ params }: { params: { id: string } }) {
  const shared = await getSharedPost(params.id)

  if (!shared) {
    return (
      <PublicShell>
        <div className="w-20 h-20 rounded-full bg-[#f6d3e4] flex items-center justify-center text-4xl mb-5" aria-hidden="true">🌸</div>
        <h1 className="text-2xl font-black mb-3">This post isn&apos;t available</h1>
        <p className="text-[#6b5560] mb-2">It may have been removed or made private.</p>
        <AppButtons openHref="haven://" openLabel={<>Open <Wordmark /></>} />
        <Footer />
      </PublicShell>
    )
  }

  const { post, owner } = shared
  return (
    <PublicShell>
      <a href={`/u/${owner.username}`} className="flex items-center gap-2.5 mb-6 self-start">
        {owner.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumb(owner.avatar_url, 120)} alt="" className="w-10 h-10 rounded-full object-cover border-2 border-white" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#e7a6c6] to-[#b8668f] border-2 border-white" aria-hidden="true" />
        )}
        <span className="text-left">
          <span className="block text-sm font-bold">{owner.username}</span>
          <span className="block text-xs text-[#8a7480]">posted on <Wordmark /></span>
        </span>
      </a>

      <div className="w-full bg-white p-3 pb-4 rounded-md shadow-[0_18px_40px_rgba(42,22,32,0.18)] -rotate-[1.5deg]">
        {post.kind === "photo" && post.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumb(post.image, 900)} alt="" className="w-full max-h-[60vh] object-cover rounded-sm" />
        ) : (
          <p className="text-xl leading-snug py-10 px-4" style={{ fontFamily: "Fraunces, Georgia, serif", fontStyle: "italic", fontWeight: 600 }}>
            {post.text}
          </p>
        )}
        {post.kind === "photo" && post.text && (
          <p className="text-left text-[15px] leading-relaxed text-[#4a3540] mt-3 px-1" style={{ fontFamily: "Lora, Georgia, serif" }}>
            {post.text}
          </p>
        )}
      </div>

      <AppButtons openHref={`haven://p/${post.id}`} openLabel={<>See it on <Wordmark /></>} />
      <Footer />
    </PublicShell>
  )
}
