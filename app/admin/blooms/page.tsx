// Admin: Blooms (short videos). Watch, check stats, hide/delete, and sort out
// uploads that got stuck or failed.
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { fmtDateTime, getAdminTZ } from "@/lib/date"
import BloomRow, { type BloomRowData } from "@/components/BloomRow"
import BloomUploadRow from "@/components/BloomUploadRow"
import { getBunnyStats } from "./actions"

export const dynamic = "force-dynamic"

const VIEWS = [
  { value: "all", label: "All" },
  { value: "reported", label: "Reported" },
  { value: "hidden", label: "Hidden" },
  { value: "uploads", label: "Uploads" },
]

export default async function BloomsAdmin({ searchParams }: { searchParams: { view?: string } }) {
  const tz = await getAdminTZ()
  const view = VIEWS.find(v => v.value === searchParams.view)?.value ?? "all"
  const now = Date.now()
  const d30 = new Date(now - 30 * 86400_000).toISOString()
  const d7 = new Date(now - 7 * 86400_000).toISOString()

  const [{ data: posts }, { data: settings }, { data: uploads }, bunny] = await Promise.all([
    supabase.from("posts")
      .select("id, user_id, content, created_at, visibility, archived_at, camera_filter, video_id, video_duration, profiles(username), likes(count), replies(count)")
      .not("video_id", "is", null)
      .order("created_at", { ascending: false })
      .limit(300),
    supabase.from("app_settings").select("key, value").in("key", ["blooms_enabled", "blooms_testers"]),
    supabase.from("bloom_uploads")
      .select("video_id, user_id, status, caption, created_at, profiles(username)")
      .neq("status", "ready")
      .gte("created_at", d30)
      .order("created_at", { ascending: false })
      .limit(100),
    getBunnyStats().catch(() => null),
  ])

  const list = posts ?? []
  const ids = list.map(p => p.id)
  const [{ data: views }, { data: reports }] = await Promise.all([
    ids.length
      ? supabase.from("bloom_views").select("post_id, user_id, watched_seconds, completed, created_at").in("post_id", ids).limit(20000)
      : Promise.resolve({ data: [] as any[] }),
    ids.length
      ? supabase.from("reports").select("reported_post_id, status").in("reported_post_id", ids).eq("status", "pending")
      : Promise.resolve({ data: [] as any[] }),
  ])

  // Per-Bloom stats
  const durById = new Map(list.map(p => [p.id, Number(p.video_duration) || 0]))
  const stat: Record<string, { views: number; viewers: Set<string>; pctSum: number; completions: number }> = {}
  for (const v of views ?? []) {
    const s = (stat[v.post_id] ??= { views: 0, viewers: new Set(), pctSum: 0, completions: 0 })
    s.views++
    s.viewers.add(v.user_id)
    const dur = durById.get(v.post_id) || 0
    if (dur > 0) s.pctSum += Math.min(1, Number(v.watched_seconds) / dur)
    if (v.completed) s.completions++
  }
  const reportCount: Record<string, number> = {}
  for (const r of reports ?? []) reportCount[r.reported_post_id] = (reportCount[r.reported_post_id] || 0) + 1

  const rows: BloomRowData[] = list.map((p: any) => {
    const s = stat[p.id]
    return {
      id: p.id,
      videoId: p.video_id,
      userId: p.user_id,
      username: p.profiles?.username ?? null,
      caption: p.content || "",
      duration: Number(p.video_duration) || 0,
      createdLabel: fmtDateTime(p.created_at, tz),
      visibility: p.visibility || "public",
      hidden: !!p.archived_at,
      likes: p.likes?.[0]?.count ?? 0,
      comments: p.replies?.[0]?.count ?? 0,
      views: s?.views ?? 0,
      viewers: s?.viewers.size ?? 0,
      avgPct: s && s.views ? Math.round((s.pctSum / s.views) * 100) : null,
      completions: s?.completions ?? 0,
      openReports: reportCount[p.id] || 0,
      look: p.camera_filter,
    }
  })

  const shown = view === "reported" ? rows.filter(r => r.openReports > 0)
    : view === "hidden" ? rows.filter(r => r.hidden)
    : rows

  // Summary (last 30 days, from our own tracking)
  const views30 = (views ?? []).filter(v => v.created_at >= d30)
  const watch30 = views30.reduce((a, v) => a + Number(v.watched_seconds || 0), 0)
  const pcts = rows.filter(r => r.avgPct !== null).map(r => r.avgPct as number)
  const settingsMap = Object.fromEntries((settings ?? []).map(s => [s.key, s.value]))
  const live = settingsMap.blooms_enabled === "true"
  const stuck = (uploads ?? []).filter(u => u.status !== "failed")
  const failed = (uploads ?? []).filter(u => u.status === "failed")

  const cards = [
    { label: "Peeks", value: rows.filter(r => !r.hidden).length, sub: `${list.filter(p => p.created_at >= d7).length} this week` },
    { label: "Views", value: views30.length, sub: "last 30 days" },
    { label: "Watch time", value: `${Math.round(watch30 / 60)} min`, sub: "last 30 days" },
    { label: "Avg watched", value: pcts.length ? `${Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length)}%` : "—", sub: "per Peek" },
    { label: "Bunny plays", value: bunny ? bunny.views : "—", sub: bunny ? `${Math.round(bunny.watchSeconds / 60)} min watched` : "couldn't load" },
    { label: "Uploads", value: stuck.length, sub: `${failed.length} failed (30 days)` },
  ]

  return (
    <div>
      <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h2 className="text-2xl font-black text-white mb-1">
            <span style={{ fontFamily: "Poppins, system-ui, sans-serif" }} className="lowercase">peeks</span>
          </h2>
          <p className="text-gray-500 text-sm">Short videos on Bunny Stream</p>
        </div>
        <Link href="/admin/settings" className={`text-xs font-bold px-3 py-2 rounded-xl border ${live ? "bg-[#e378ac]/10 text-[#e378ac] border-[#e378ac]/30" : "bg-white/5 text-gray-300 border-[#2a2a2a]"}`}>
          {live ? "Everyone can post" : `Soft launch · testers: ${settingsMap.blooms_testers || "none"}`} · change in Settings
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 mb-8">
        {cards.map(c => (
          <div key={c.label} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-4">
            <p className="text-gray-500 text-xs font-bold uppercase tracking-wide mb-1">{c.label}</p>
            <p className="text-white text-2xl font-black [font-variant-numeric:tabular-nums]">{c.value}</p>
            <p className="text-gray-600 text-[11px] mt-0.5">{c.sub}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mb-5 flex-wrap">
        {VIEWS.map(v => {
          const count = v.value === "reported" ? rows.filter(r => r.openReports > 0).length
            : v.value === "hidden" ? rows.filter(r => r.hidden).length
            : v.value === "uploads" ? (uploads ?? []).length : rows.length
          return (
            <Link
              key={v.value}
              href={`/admin/blooms?view=${v.value}`}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition ${view === v.value ? "bg-[#e378ac] text-white" : "bg-[#1a1a1a] text-gray-400 hover:text-white border border-[#2a2a2a]"}`}
            >
              {v.label} <span className="opacity-60">{count}</span>
            </Link>
          )
        })}
      </div>

      {view === "uploads" ? (
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl overflow-hidden">
          {(uploads ?? []).length === 0 && <p className="px-5 py-10 text-center text-gray-600">No uploads in progress or failed.</p>}
          {(uploads ?? []).map((u: any) => (
            <BloomUploadRow
              key={u.video_id}
              u={{
                videoId: u.video_id, userId: u.user_id, username: u.profiles?.username ?? null, status: u.status,
                caption: u.caption || "", createdLabel: fmtDateTime(u.created_at, tz),
                ageMin: Math.round((now - new Date(u.created_at).getTime()) / 60000),
              }}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {shown.length === 0 && <p className="text-gray-600 py-10">Nothing here.</p>}
          {shown.map(b => <BloomRow key={b.id} b={b} />)}
        </div>
      )}
    </div>
  )
}
