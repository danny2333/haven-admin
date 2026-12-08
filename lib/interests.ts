// lib/interests.ts
// What a person is into, for their admin page. Same idea as the app's own
// taste (Haven services/taste.js): topics of the posts they like, save,
// comment on, repost, open, linger on or watch to the end, recent activity
// counting more (halves every 21 days), "Not for me" counting against.
// Topic = posts.topic (picked by Claude) or the category the poster chose.
// Their anonymous posts are never read (they aren't linked to them).
import { supabase } from "@/lib/supabase"

export const TOPICS: Record<string, { label: string; emoji: string }> = {
  squad: { label: "Squad", emoji: "👯" }, style: { label: "Style", emoji: "👗" }, beauty: { label: "Beauty", emoji: "💄" },
  selfie: { label: "Selfie", emoji: "🤳" }, fitness: { label: "Fitness", emoji: "🏋️" }, food: { label: "Food", emoji: "🍽️" },
  travel: { label: "Travel", emoji: "✈️" }, nightout: { label: "Night Out", emoji: "🌙" }, lifestyle: { label: "Lifestyle", emoji: "🌿" },
  wellness: { label: "Wellness", emoji: "🧘" }, art: { label: "Art", emoji: "🎨" }, family: { label: "Family", emoji: "🏠" },
  nature: { label: "Nature", emoji: "🌸" }, career: { label: "Career", emoji: "💼" }, faith: { label: "Faith", emoji: "🙌" },
  hair: { label: "Hair", emoji: "💇‍♀️" }, celebrate: { label: "Celebrations", emoji: "🎉" }, love: { label: "Love & Dating", emoji: "💕" },
  home: { label: "Home", emoji: "🛋️" }, shopping: { label: "Shopping", emoji: "🛍️" }, music: { label: "Music", emoji: "🎧" },
  books: { label: "Books", emoji: "📚" }, pets: { label: "Pets", emoji: "🐶" }, school: { label: "School", emoji: "🎓" },
}
// Older sign-up choices that map onto today's topics
const PICK_TO_TOPIC: Record<string, string> = {
  fashion: "style", mental_health: "wellness", relationships: "love", photography: "art", sports: "fitness", film: "lifestyle",
}

const W = { like: 1.0, save: 1.5, comment: 1.2, repost: 1.3, peekDone: 0.8, peekHalf: 0.5, open: 0.6, dwell: 0.3, dwellLong: 0.5, hidden: -1.5 }
const HALF_LIFE_DAYS = 21
const DAYS = 90

export type Interest = { key: string; label: string; emoji: string; share: number; likes: number; saves: number; comments: number }
export type Interests = {
  top: Interest[]          // strongest first, share of all positive interest (0..1)
  notForThem: string[]     // topics they mostly hide ("Not for me")
  picks: string[]          // what they chose at sign-up
  postsAbout: { key: string; count: number }[] // what their own (non-anonymous) posts are about
  actions: number          // likes + saves + comments + reposts counted (last 90 days)
}

type Row = { post_id: string; at: string }

export async function getUserInterests(userId: string): Promise<Interests> {
  const since = new Date(Date.now() - DAYS * 86400000).toISOString()
  const rows = async (table: string, cols: string, timeCol = "created_at", limit = 500) => {
    const { data } = await supabase.from(table).select(cols).eq("user_id", userId).gte(timeCol, since)
      .order(timeCol, { ascending: false }).limit(limit)
    return (data || []) as any[]
  }
  const [likes, saves, comments, reposts, hidden, views, signals, profile, own] = await Promise.all([
    rows("likes", "post_id, created_at"),
    rows("moodboard_items", "post_id, created_at"),
    rows("replies", "post_id, created_at"),
    rows("reposts", "post_id, created_at"),
    rows("post_hidden", "post_id, created_at"),
    rows("bloom_views", "post_id, watched_seconds, completed, updated_at", "updated_at"),
    rows("post_signals", "post_id, dwell_ms, opened, updated_at", "updated_at"),
    supabase.from("profiles").select("interests").eq("id", userId).maybeSingle().then(r => r.data),
    supabase.from("posts").select("topic, category").eq("user_id", userId).eq("is_anonymous", false).limit(1000).then(r => r.data || []),
  ])

  // Topic of every post they touched (theirs excluded: liking your own post says nothing)
  const ids = [...new Set([...likes, ...saves, ...comments, ...reposts, ...hidden, ...views, ...signals].map(r => r.post_id).filter(Boolean))]
  const meta = new Map<string, { topic: string | null; user_id: string | null; video_duration: number | null }>()
  for (let i = 0; i < ids.length; i += 150) {
    const { data } = await supabase.from("posts").select("id, topic, category, user_id, video_duration").in("id", ids.slice(i, i + 150))
    ;(data || []).forEach((p: any) => meta.set(p.id, { topic: p.topic || p.category || null, user_id: p.user_id, video_duration: p.video_duration }))
  }
  const topicOf = (postId: string) => {
    const m = meta.get(postId)
    if (!m || m.user_id === userId || !m.topic || !TOPICS[m.topic]) return null
    return m.topic
  }

  const score: Record<string, number> = {}
  const count: Record<string, { likes: number; saves: number; comments: number }> = {}
  const decay = (at: string) => Math.pow(0.5, (Date.now() - new Date(at).getTime()) / 86400000 / HALF_LIFE_DAYS)
  const add = (list: Row[], w: number, kind?: "likes" | "saves" | "comments") => list.forEach(r => {
    const t = topicOf(r.post_id)
    if (!t) return
    score[t] = (score[t] || 0) + w * decay(r.at)
    if (kind) (count[t] ||= { likes: 0, saves: 0, comments: 0 })[kind]++
  })
  const at = (list: any[], col = "created_at"): Row[] => list.map(r => ({ post_id: r.post_id, at: r[col] }))

  add(at(likes), W.like, "likes")
  add(at(saves), W.save, "saves")
  add(at(comments), W.comment, "comments")
  add(at(reposts), W.repost)
  add(at(hidden), W.hidden)
  const engaged = new Set([...likes, ...saves, ...comments, ...reposts, ...hidden].map(r => r.post_id))
  views.forEach((v: any) => {
    const dur = meta.get(v.post_id)?.video_duration || 0
    const w = v.completed ? W.peekDone : dur && v.watched_seconds >= dur / 2 ? W.peekHalf : 0
    if (w) add([{ post_id: v.post_id, at: v.updated_at }], w)
  })
  signals.filter((s: any) => !engaged.has(s.post_id)).forEach((s: any) => {
    const w = (s.opened ? W.open : 0) + (s.dwell_ms >= 8000 ? W.dwellLong : s.dwell_ms >= 3000 ? W.dwell : 0)
    if (w) add([{ post_id: s.post_id, at: s.updated_at }], w)
  })

  const positive = Object.values(score).reduce((s, v) => s + Math.max(0, v), 0)
  const top = Object.entries(score)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([key, v]) => ({
      key, ...TOPICS[key], share: positive ? v / positive : 0,
      ...(count[key] || { likes: 0, saves: 0, comments: 0 }),
    }))

  const postsAbout: Record<string, number> = {}
  own.forEach((p: any) => { const t = p.topic || p.category; if (t && TOPICS[t]) postsAbout[t] = (postsAbout[t] || 0) + 1 })

  const picks = [...new Set(((profile as any)?.interests || []).map((i: string) => PICK_TO_TOPIC[i] || i))]
    .filter((k): k is string => typeof k === "string" && !!TOPICS[k])

  return {
    top,
    notForThem: Object.entries(score).filter(([, v]) => v < -0.5).sort((a, b) => a[1] - b[1]).map(([k]) => k),
    picks,
    postsAbout: Object.entries(postsAbout).sort((a, b) => b[1] - a[1]).map(([key, count]) => ({ key, count })),
    actions: likes.length + saves.length + comments.length + reposts.length,
  }
}
