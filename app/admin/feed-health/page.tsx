// Admin: Feed Health. Is the algorithm working? Per day: how much people
// scroll, how often they react, how long they stay on posts, and how much of
// what they see matches their favourite topics. Data: feed_health() and
// feed_topic_health() (Haven/scratch/algorithm_v2.sql).
import { supabase } from "@/lib/supabase"

export const revalidate = 0

type Day = { day: string; people: number; seen: number; likes: number; saves: number; comments: number; dwell3: number; opened: number; matched: number }
type Topic = { topic: string; posts: number; seen: number; likes: number; saves: number }

const pct = (a: number, b: number) => (b ? (100 * a) / b : 0)
const fmtPct = (v: number) => `${v.toFixed(v < 10 ? 1 : 0)}%`

function sum(rows: Day[]) {
  return rows.reduce((t, r) => ({
    people: t.people + r.people, seen: t.seen + r.seen, likes: t.likes + r.likes, saves: t.saves + r.saves,
    comments: t.comments + r.comments, dwell3: t.dwell3 + r.dwell3, opened: t.opened + r.opened, matched: t.matched + r.matched,
  }), { people: 0, seen: 0, likes: 0, saves: 0, comments: 0, dwell3: 0, opened: 0, matched: 0 })
}

function Tile({ label, now, before, hint, isPct = true }: { label: string; now: number; before: number; hint: string; isPct?: boolean }) {
  const diff = now - before
  const up = diff >= 0
  return (
    <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-5">
      <p className="text-xs text-gray-500 uppercase tracking-wide font-bold">{label}</p>
      <p className="text-3xl font-black text-white mt-2 tabular-nums">{isPct ? fmtPct(now) : now.toFixed(0)}</p>
      <p className={`text-xs mt-1 tabular-nums ${before === 0 ? "text-gray-500" : up ? "text-emerald-400" : "text-red-400"}`}>
        {before === 0 ? "no earlier week to compare" : `${up ? "▲" : "▼"} ${isPct ? fmtPct(Math.abs(diff)) + " pts" : Math.abs(diff).toFixed(0)} vs the week before`}
      </p>
      <p className="text-xs text-gray-500 mt-3">{hint}</p>
    </div>
  )
}

export default async function FeedHealthPage() {
  const [{ data: daysData, error }, { data: topicData }] = await Promise.all([
    supabase.rpc("feed_health", { p_days: 28 }),
    supabase.rpc("feed_topic_health", { p_days: 14 }),
  ])

  if (error) {
    return (
      <div>
        <h2 className="text-2xl font-black text-white mb-1">Feed Health</h2>
        <p className="text-gray-400 text-sm">Run <code className="text-[#e378ac]">scratch/algorithm_v2.sql</code> in Supabase to turn this page on. ({error.message})</p>
      </div>
    )
  }

  const days = (daysData ?? []) as Day[]
  const week = sum(days.slice(0, 7))
  const prev = sum(days.slice(7, 14))
  const perPerson = (t: ReturnType<typeof sum>) => (t.people ? t.seen / t.people : 0)
  const react = (t: ReturnType<typeof sum>) => pct(t.likes + t.saves + t.comments, t.seen)
  const topics = ((topicData ?? []) as Topic[]).filter(t => t.posts > 0)
  const maxSeen = Math.max(1, ...days.map(d => d.seen))

  return (
    <div>
      <h2 className="text-2xl font-black text-white mb-1">Feed Health</h2>
      <p className="text-gray-500 text-sm mb-8">
        Is the algorithm working? If people see more of what they like, they scroll further, react more and stay longer on posts.
        Last 7 days vs the 7 before. Counts exclude people seeing their own posts.
      </p>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-10">
        <Tile label="Posts seen per person / day" now={perPerson(week)} before={perPerson(prev)} isPct={false}
          hint="How far people scroll in Home and Explore. Higher = the feed holds them." />
        <Tile label="Reaction rate" now={react(week)} before={react(prev)}
          hint="Likes + saves + comments per post seen." />
        <Tile label="Stayed 3s+" now={pct(week.dwell3, week.seen)} before={pct(prev.dwell3, prev.seen)}
          hint="Posts someone stopped on for 3+ seconds in Home, per post seen." />
        <Tile label="Matches their taste" now={pct(week.matched, week.seen)} before={pct(prev.matched, prev.seen)}
          hint="Seen posts in one of that person's top 3 topics (from their likes and saves). Around 50-75% is healthy; 100% would mean no discovery." />
      </div>

      <div className="mb-10">
        <p className="text-xs text-gray-500 uppercase tracking-wide font-bold mb-4">By day (last 28)</p>
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl overflow-x-auto">
          <table className="w-full text-sm tabular-nums">
            <thead>
              <tr className="text-left text-xs text-gray-500 uppercase tracking-wide border-b border-[#2a2a2a]">
                <th className="px-4 py-3">Day</th><th className="px-4 py-3">People</th><th className="px-4 py-3 w-1/4">Seen</th>
                <th className="px-4 py-3">Likes</th><th className="px-4 py-3">Saves</th><th className="px-4 py-3">Comments</th>
                <th className="px-4 py-3">Reaction rate</th><th className="px-4 py-3">Stayed 3s+</th><th className="px-4 py-3">Opened</th><th className="px-4 py-3">Matches taste</th>
              </tr>
            </thead>
            <tbody>
              {days.map(d => (
                <tr key={d.day} className="border-b border-[#222] last:border-0 text-gray-300">
                  <td className="px-4 py-2.5 text-gray-400 whitespace-nowrap">{new Date(d.day + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</td>
                  <td className="px-4 py-2.5">{d.people}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="h-2 rounded-full bg-[#e378ac]" style={{ width: `${(100 * d.seen) / maxSeen}%`, minWidth: d.seen ? 2 : 0 }} />
                      <span>{d.seen}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">{d.likes}</td>
                  <td className="px-4 py-2.5">{d.saves}</td>
                  <td className="px-4 py-2.5">{d.comments}</td>
                  <td className="px-4 py-2.5">{d.seen ? fmtPct(pct(d.likes + d.saves + d.comments, d.seen)) : "-"}</td>
                  <td className="px-4 py-2.5">{d.seen ? fmtPct(pct(d.dwell3, d.seen)) : "-"}</td>
                  <td className="px-4 py-2.5">{d.opened}</td>
                  <td className="px-4 py-2.5">{d.seen ? fmtPct(pct(d.matched, d.seen)) : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <p className="text-xs text-gray-500 uppercase tracking-wide font-bold mb-1">Topics (last 14 days)</p>
        <p className="text-xs text-gray-500 mb-4">Topics people react to most should be seen most. A topic with a high reaction rate but few views is under-served.</p>
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl overflow-x-auto">
          <table className="w-full text-sm tabular-nums">
            <thead>
              <tr className="text-left text-xs text-gray-500 uppercase tracking-wide border-b border-[#2a2a2a]">
                <th className="px-4 py-3">Topic</th><th className="px-4 py-3">Posts</th><th className="px-4 py-3">Seen</th>
                <th className="px-4 py-3">Likes</th><th className="px-4 py-3">Saves</th><th className="px-4 py-3">Reaction rate</th>
              </tr>
            </thead>
            <tbody>
              {topics.map(t => (
                <tr key={t.topic} className="border-b border-[#222] last:border-0 text-gray-300">
                  <td className="px-4 py-2.5 text-white capitalize">{t.topic === "nightout" ? "night out" : t.topic === "love" ? "love & dating" : t.topic === "celebrate" ? "celebrations" : t.topic}</td>
                  <td className="px-4 py-2.5">{t.posts}</td>
                  <td className="px-4 py-2.5">{t.seen}</td>
                  <td className="px-4 py-2.5">{t.likes}</td>
                  <td className="px-4 py-2.5">{t.saves}</td>
                  <td className="px-4 py-2.5">{t.seen ? fmtPct(pct(t.likes + t.saves, t.seen)) : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
