import { requireAdmin } from "@/lib/auth"
import CodesTable from "@/components/CodesTable"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { revalidatePath } from "next/cache"

async function generateCodes(formData: FormData) {
  "use server"
  await requireAdmin()
  const count = Math.min(Math.max(parseInt(formData.get("count") as string) || 10, 1), 200)
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
  const CHARS = "ABCDEFGHJKLMNPQRTUVWXYZ2346789"
  const randomCode = () => {
    const bytes = new Uint8Array(8)
    crypto.getRandomValues(bytes)
    let code = ""
    for (let i = 0; i < 8; i++) {
      if (i === 4) code += "-"
      code += CHARS[bytes[i] % CHARS.length]
    }
    return code
  }
  const rows = Array.from({ length: count }, () => ({ code: randomCode(), expires_at: expiresAt }))
  await supabase.from("invite_codes").insert(rows)
  revalidatePath("/admin/codes")
}

async function deleteCode(id: string) {
  "use server"
  await requireAdmin()
  await supabase.from("invite_codes").delete().eq("id", id)
  revalidatePath("/admin/codes")
}

async function deleteAllUnused() {
  "use server"
  await requireAdmin()
  // Only delete unused codes that have already expired — never valid future codes
  await supabase
    .from("invite_codes")
    .delete()
    .is("used_by", null)
    .is("used_at", null)
    .lt("expires_at", new Date().toISOString())
  revalidatePath("/admin/codes")
}

async function deleteAllExpired() {
  "use server"
  await requireAdmin()
  // used_by alone isn't enough — it gets cleared to null if the redeemer's
  // account is later deleted, but used_at stays set as the permanent record
  // that the code really was used. Checking only used_by could delete a
  // genuinely-used code that just happens to belong to a deleted account.
  await supabase
    .from("invite_codes")
    .delete()
    .is("used_by", null)
    .is("used_at", null)
    .lt("expires_at", new Date().toISOString())
  revalidatePath("/admin/codes")
}

export default async function Codes() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  const [
    { data: rawCodes, error },
    { count: unusedCount },
    { count: usedCount },
    { data: inviteEvents, error: eventsError },
    { count: memberCount },
  ] = await Promise.all([
    supabase
      .from("invite_codes")
      .select("id, code, created_at, used_at, expires_at, created_by, used_by")
      .order("created_at", { ascending: false })
      .limit(500),
    supabase.from("invite_codes").select("id", { count: "exact", head: true }).is("used_by", null).gte("expires_at", new Date().toISOString()),
    supabase.from("invite_codes").select("id", { count: "exact", head: true }).not("used_by", "is", null),
    supabase.from("invite_events").select("event").gte("created_at", thirtyDaysAgo).limit(5000),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
  ])

  if (error) console.error("Codes query error:", error)

  // Fetch profiles for all creators/redeemers in one query
  const allUserIds = [...new Set([
    ...(rawCodes ?? []).map((c: any) => c.created_by).filter(Boolean),
    ...(rawCodes ?? []).map((c: any) => c.used_by).filter(Boolean),
  ])]
  const { data: profiles } = allUserIds.length > 0
    ? await supabase.from("profiles").select("id, username").in("id", allUserIds)
    : { data: [] }
  const profileMap: Record<string, { id: string; username: string }> = {}
  for (const p of profiles ?? []) profileMap[p.id] = p

  const codes = (rawCodes ?? []).map((c: any) => ({
    id: c.id,
    code: c.code,
    created_at: c.created_at,
    used_at: c.used_at,
    expires_at: c.expires_at ?? null,
    creator: c.created_by && profileMap[c.created_by] ? profileMap[c.created_by] : null,
    redeemer: c.used_by && profileMap[c.used_by] ? profileMap[c.used_by] : null,
  }))

  const now = new Date().toISOString()
  // Matches deleteAllExpired's own filter exactly (used_at, not just
  // redeemer/used_by, which gets cleared to null if the account is deleted)
  // so the count shown always matches what the button actually deletes.
  const expiredCount = codes.filter((c: any) => !c.used_at && c.expires_at && c.expires_at < now).length

  // ── Invite growth (last 30 days) ──
  const countEvent = (e: string) => eventsError ? null : (inviteEvents ?? []).filter((r: any) => r.event === e).length
  const shared30 = countEvent("shared")
  const prompts30 = countEvent("prompt_shown")
  const joined30 = codes.filter((c: any) => c.creator && c.used_at && c.used_at >= thirtyDaysAgo).length
  const inviterCounts: Record<string, { username: string; n: number }> = {}
  for (const c of codes as any[]) {
    if (!c.creator || !c.used_at) continue
    inviterCounts[c.creator.id] ??= { username: c.creator.username, n: 0 }
    inviterCounts[c.creator.id].n++
  }
  const topInviters = Object.entries(inviterCounts).sort((a, b) => b[1].n - a[1].n).slice(0, 5)
  const invitersCount = Object.keys(inviterCounts).length
  const growthStats = [
    { label: "Invites shared", sub: "last 30 days", value: shared30 === null ? "—" : String(shared30) },
    { label: "Friends joined", sub: "last 30 days", value: String(joined30) },
    { label: "Share → join", sub: "last 30 days", value: shared30 ? `${Math.round((joined30 / shared30) * 100)}%` : "—" },
    { label: "Members who invited", sub: "all time", value: `${invitersCount}/${memberCount ?? 0}` },
  ]

  return (
    <div>
      <div className="mb-8">
        <p className="text-gray-500 text-xs uppercase tracking-wide font-bold mb-3">Invite growth</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          {growthStats.map(s => (
            <div key={s.label} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-5">
              <p className="text-gray-500 text-xs font-bold mb-1">{s.label} <span className="font-normal text-gray-600">· {s.sub}</span></p>
              <p className="text-white text-3xl font-black">{s.value}</p>
            </div>
          ))}
        </div>
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <span className="text-gray-500 font-bold">Top inviters</span>
          {topInviters.length === 0 && <span className="text-gray-600">No codes used yet</span>}
          {topInviters.map(([id, t]) => (
            <Link key={id} href={`/admin/users/${id}`} className="text-[#e378ac] font-semibold hover:underline">
              @{t.username} <span className="text-gray-400 font-normal">· {t.n}</span>
            </Link>
          ))}
          {prompts30 !== null && (
            <span className="text-gray-600 ml-auto text-xs">{prompts30} invite prompts shown in the app (30 days)</span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-black text-white mb-1">Invite Codes</h2>
          <p className="text-gray-500 text-sm">
            {unusedCount ?? 0} active · {usedCount ?? 0} used
            {expiredCount > 0 && <span className="text-orange-400"> · {expiredCount} expired</span>}
          </p>
        </div>
        <div className="flex gap-2">
          {expiredCount > 0 && (
            <form action={deleteAllExpired}>
              <button className="bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/20 text-sm font-bold px-4 py-2 rounded-xl transition">
                Delete {expiredCount} expired
              </button>
            </form>
          )}

          <form action={generateCodes} className="flex items-center gap-2">
            <input
              type="number"
              name="count"
              defaultValue={10}
              min={1}
              max={200}
              className="w-20 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-3 py-2 text-sm text-white text-center focus:outline-none focus:border-[#e378ac]"
            />
            <button className="bg-[#e378ac] hover:bg-[#c0547a] text-white text-sm font-bold px-4 py-2 rounded-xl transition">
              + Generate
            </button>
          </form>
        </div>
      </div>

      <CodesTable codes={codes} onDelete={deleteCode} />
    </div>
  )
}
