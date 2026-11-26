export const dynamic = "force-dynamic"

import { supabase } from "@/lib/supabase"
import { getAdminTZ, localDayStart } from "@/lib/date"

async function getStats() {
  const tz = await getAdminTZ()
  const todayStart = localDayStart(tz)

  // A streak is active only if the user posted within the last 48 hours
  const twoDaysAgo = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString().split("T")[0]
  const sevenDaysAgo  = new Date(Date.now() - 7  * 24 * 60 * 60 * 1000).toISOString()
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  const toDateStr = (d: Date) => d.toISOString().slice(0, 10)

  const [users, posts, waitlist, requests, codes, dailyToday, activeStreaks, newToday, dau, wau, mau, pushOn] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("posts").select("id", { count: "exact", head: true }),
    supabase.from("waitlist").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("code_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("invite_codes").select("id", { count: "exact", head: true }).is("used_by", null).or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`),
    supabase.from("daily_posts").select("id", { count: "exact", head: true }).gte("created_at", todayStart.toISOString()),
    supabase.from("profiles").select("id", { count: "exact", head: true }).gt("current_streak", 0).gte("last_post_date", twoDaysAgo),
    supabase.from("profiles").select("id", { count: "exact", head: true }).gte("created_at", todayStart.toISOString()),
    // Same source as Analytics (user_active_days) so the two pages always agree
    supabase.from("user_active_days").select("user_id").gte("day", toDateStr(todayStart)),
    supabase.from("user_active_days").select("user_id").gte("day", toDateStr(new Date(sevenDaysAgo))),
    supabase.from("user_active_days").select("user_id").gte("day", toDateStr(new Date(thirtyDaysAgo))),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("push_status", "granted"),
  ])

  const val = (res: { count: number | null; error: any }) =>
    res.error ? null : (res.count ?? 0)
  const distinct = (res: { data: { user_id: string }[] | null; error: any }) =>
    res.error ? null : new Set((res.data ?? []).map(r => r.user_id)).size

  return {
    users:        val(users),
    posts:        val(posts),
    waitlist:     val(waitlist),
    requests:     val(requests),
    codesLeft:    val(codes),
    dailyToday:   val(dailyToday),
    activeStreaks: val(activeStreaks),
    newToday:     val(newToday),
    dau:          distinct(dau),
    wau:          distinct(wau),
    mau:          distinct(mau),
    pushOn:       val(pushOn),
  }
}

export default async function Dashboard() {
  const stats = await getStats()

  const cards = [
    { label: "Total Users",        value: stats.users,        color: "text-[#e378ac]" },
    { label: "Joined Today",       value: stats.newToday,     color: "text-[#e378ac]" },
    { label: "Daily Active Users",   value: stats.dau,          color: "text-emerald-400" },
    { label: "Weekly Active Users",  value: stats.wau,          color: "text-emerald-400" },
    { label: "Monthly Active Users", value: stats.mau,          color: "text-emerald-400" },
    { label: "Notifications On",   value: stats.pushOn === null || stats.users === null ? null : `${stats.pushOn}/${stats.users}`, color: "text-emerald-400" },
    { label: "Total Posts",        value: stats.posts,        color: "text-purple-400" },
    { label: "Stories Today",      value: stats.dailyToday,   color: "text-orange-400" },
    { label: "Active Streaks",     value: stats.activeStreaks, color: "text-yellow-400" },
    { label: "Waitlist Pending",   value: stats.waitlist,     color: "text-blue-400" },
    { label: "Code Requests",      value: stats.requests,     color: "text-red-400" },
    { label: "Unused Codes Left",  value: stats.codesLeft,    color: "text-green-400" },
  ]

  return (
    <div>
      <h2 className="text-2xl font-black text-white mb-1">Dashboard</h2>
      <p className="text-gray-500 text-sm mb-8">Overview of Haven</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(card => (
          <div key={card.label} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-6">
            <p className="text-gray-500 text-sm mb-2">{card.label}</p>
            <p className={`text-4xl font-black ${card.color}`}>
              {card.value === null ? <span className="text-red-400 text-lg">error</span> : card.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
