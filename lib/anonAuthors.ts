// New anon posts and replies in Anon threads don't carry the author's id
// (Haven scratch/anon_identity_step1.sql). The real author lives in
// anon_post_authors / anon_reply_authors -- admin (service key) can read them.
// These put the author back onto rows so admin pages keep showing who it was.
import { supabase } from "@/lib/supabase"

type Prof = { username: string | null; email?: string | null; display_name?: string | null; avatar_url?: string | null }

/** Posts: fill user_id + profiles on anon posts whose author is hidden */
export async function withAnonPostAuthors<T extends { id: string; is_anonymous?: boolean | null; user_id?: string | null; profiles?: any }>(rows: T[]): Promise<T[]> {
  const ids = rows.filter(r => r.is_anonymous && !r.user_id).map(r => r.id)
  if (!ids.length) return rows
  const { data } = await supabase
    .from("anon_post_authors")
    .select("post_id, user_id, profiles:user_id(username, email, display_name, avatar_url)")
    .in("post_id", ids)
  const byPost = new Map<string, { user_id: string; profiles: Prof | null }>()
  for (const a of (data ?? []) as any[]) byPost.set(a.post_id, { user_id: a.user_id, profiles: a.profiles })
  return rows.map(r => {
    const a = byPost.get(r.id)
    return a ? { ...r, user_id: a.user_id, profiles: a.profiles ?? r.profiles } : r
  })
}

/** Replies: same for replies whose author is hidden */
export async function withAnonReplyAuthors<T extends { id: string; user_id?: string | null; profiles?: any }>(rows: T[]): Promise<T[]> {
  const ids = rows.filter(r => !r.user_id).map(r => r.id)
  if (!ids.length) return rows
  const { data } = await supabase
    .from("anon_reply_authors")
    .select("reply_id, user_id, profiles:user_id(username, email, display_name, avatar_url)")
    .in("reply_id", ids)
  const byReply = new Map<string, { user_id: string; profiles: Prof | null }>()
  for (const a of (data ?? []) as any[]) byReply.set(a.reply_id, { user_id: a.user_id, profiles: a.profiles })
  return rows.map(r => {
    const a = byReply.get(r.id)
    return a ? { ...r, user_id: a.user_id, profiles: a.profiles ?? r.profiles } : r
  })
}

/** Everything a person wrote anonymously with their id hidden (for account deletion) */
export async function hiddenAnonContentOf(userId: string) {
  const [{ data: posts }, { data: replies }] = await Promise.all([
    supabase.from("anon_post_authors").select("post_id").eq("user_id", userId),
    supabase.from("anon_reply_authors").select("reply_id").eq("user_id", userId),
  ])
  return { postIds: (posts ?? []).map((p: any) => p.post_id as string), replyIds: (replies ?? []).map((r: any) => r.reply_id as string) }
}
