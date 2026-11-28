// Shared helpers for the public share pages (/u/username, /p/id).
// Only ever returns fields that are safe to show outside Haven.
import { supabase } from "@/lib/supabase"

export const APP_STORE_URL = "https://apps.apple.com/us/app/haven-for-women/id6775724802"

export type PublicProfile = {
  id: string
  username: string
  display_name: string | null
  avatar_url: string | null
  bio: string | null
}

export type PreviewPost = {
  id: string
  kind: "photo" | "text"
  image: string | null
  text: string | null
}

export async function getPublicProfile(username: string): Promise<PublicProfile | null> {
  const clean = decodeURIComponent(username || "").trim().toLowerCase()
  if (!/^[a-z0-9._]{1,40}$/.test(clean)) return null
  const { data } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url, bio, banned, suspended_until, public_preview")
    .eq("username", clean)
    .maybeSingle()
  if (!data || data.banned || data.public_preview === false) return null
  if (data.suspended_until && new Date(data.suspended_until) > new Date()) return null
  return { id: data.id, username: data.username, display_name: data.display_name, avatar_url: data.avatar_url, bio: data.bio }
}

// image_url can be a single URL, a JSON array of URLs, or a JSON text-card
export function toPreview(p: { id: string; image_url: string | null; content: string | null; headline?: string | null }): PreviewPost | null {
  const raw = p.image_url
  let image: string | null = null
  let text: string | null = null
  if (raw) {
    try {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) image = parsed.find((u: any) => typeof u === "string" && u.startsWith("http")) || null
      else if (parsed?._type === "text-card") text = parsed.text || null
    } catch {
      if (raw.startsWith("http")) image = raw
    }
  }
  if (image) return { id: p.id, kind: "photo", image, text: p.content || null }
  const words = text || p.headline || p.content
  return words ? { id: p.id, kind: "text", image: null, text: words } : null
}

const publicPostFilter = (q: any) =>
  q.eq("is_anonymous", false).is("archived_at", null).or("visibility.eq.public,visibility.is.null")

export async function getLatestPublicPosts(userId: string, limit = 3): Promise<PreviewPost[]> {
  const { data } = await publicPostFilter(
    supabase.from("posts").select("id, image_url, content, headline").eq("user_id", userId)
  )
    .order("created_at", { ascending: false })
    .limit(limit * 3)
  return (data || []).map(toPreview).filter(Boolean).slice(0, limit) as PreviewPost[]
}

// A post page only exists once its owner has shared it out of Haven
export async function getSharedPost(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null
  const { data } = await publicPostFilter(
    supabase.from("posts").select("id, user_id, image_url, content, headline, shared_externally_at").eq("id", id)
  ).maybeSingle()
  if (!data || !data.shared_externally_at) return null
  const { data: owner } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url, bio, banned, public_preview")
    .eq("id", data.user_id)
    .maybeSingle()
  if (!owner || owner.banned || owner.public_preview === false) return null
  const preview = toPreview(data)
  if (!preview) return null
  return { post: preview, owner: { id: owner.id, username: owner.username, display_name: owner.display_name, avatar_url: owner.avatar_url, bio: owner.bio } as PublicProfile }
}

// Supabase image transform for small, fast thumbnails on the web page
export function thumb(url: string, width = 600) {
  if (!url.includes("/storage/v1/object/public/")) return url
  return url.replace("/storage/v1/object/public/", "/storage/v1/render/image/public/") + `?width=${width}&quality=75`
}
