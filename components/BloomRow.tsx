"use client"
import Link from "next/link"
import { useState } from "react"
import { deleteBloom, setBloomHidden } from "@/app/admin/blooms/actions"

const CDN = "https://vz-1b0a8239-fb9.b-cdn.net"
const LIBRARY_ID = "824912"
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`

export type BloomRowData = {
  id: string
  videoId: string
  username: string | null
  userId: string
  caption: string
  duration: number
  createdLabel: string
  visibility: string
  hidden: boolean
  likes: number
  comments: number
  views: number
  viewers: number
  avgPct: number | null
  completions: number
  openReports: number
  look: string | null
}

export default function BloomRow({ b }: { b: BloomRowData }) {
  const [playing, setPlaying] = useState(false)
  const [busy, setBusy] = useState(false)
  const [gone, setGone] = useState(false)
  const [hidden, setHidden] = useState(b.hidden)
  const [err, setErr] = useState<string | null>(null)

  const onDelete = async () => {
    if (!confirm(`Delete this Peek by @${b.username} for good? The video is removed from Bunny too. This can't be undone.`)) return
    setBusy(true)
    const { error } = await deleteBloom(b.videoId)
    setBusy(false)
    if (error) setErr(error)
    else setGone(true)
  }

  const onHide = async () => {
    setBusy(true)
    const { error } = await setBloomHidden(b.id, !hidden)
    setBusy(false)
    if (error) setErr(error)
    else setHidden(h => !h)
  }

  if (gone) return null

  return (
    <div className={`bg-[#1a1a1a] border rounded-2xl p-4 flex gap-4 ${b.openReports > 0 ? "border-red-500/40" : "border-[#2a2a2a]"} ${hidden ? "opacity-60" : ""}`}>
      <div className="shrink-0 w-[150px]">
        {playing ? (
          <div className="relative w-[150px] h-[266px] rounded-xl overflow-hidden bg-black">
            <iframe
              src={`https://iframe.mediadelivery.net/embed/${LIBRARY_ID}/${b.videoId}?autoplay=true&preload=true`}
              className="absolute inset-0 w-full h-full border-0"
              allow="autoplay; encrypted-media; picture-in-picture"
              title={`Peek by ${b.username}`}
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="relative block w-[150px] h-[266px] rounded-xl overflow-hidden bg-black group"
            aria-label="Play peek"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${CDN}/${b.videoId}/thumbnail.jpg`} alt="" className="w-full h-full object-cover" />
            <span className="absolute inset-0 flex items-center justify-center text-white text-3xl bg-black/20 group-hover:bg-black/40 transition">▶</span>
            <span className="absolute top-2 left-2 bg-black/60 text-white text-[11px] font-bold rounded-full px-2 py-0.5">{fmt(b.duration)}</span>
          </button>
        )}
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Link href={`/admin/users/${b.userId}`} className="text-[#e378ac] font-bold hover:underline">@{b.username ?? "unknown"}</Link>
          <span className="text-gray-600 text-xs">{b.createdLabel}</span>
          {b.visibility === "friends" && <span className="text-[10px] font-bold uppercase tracking-wide bg-white/5 text-gray-400 px-2 py-0.5 rounded-full">friends only</span>}
          {hidden && <span className="text-[10px] font-bold uppercase tracking-wide bg-orange-500/15 text-orange-400 px-2 py-0.5 rounded-full">hidden</span>}
          {b.openReports > 0 && <Link href="/admin/reports" className="text-[10px] font-bold uppercase tracking-wide bg-red-500/15 text-red-400 px-2 py-0.5 rounded-full">{b.openReports} report{b.openReports > 1 ? "s" : ""}</Link>}
          {b.look && b.look !== "original" && <span className="text-[10px] text-gray-500">look: {b.look}</span>}
        </div>
        <p className="text-gray-300 text-sm whitespace-pre-wrap break-words line-clamp-3">{b.caption || <span className="text-gray-600 italic">No caption</span>}</p>

        <div className="grid grid-cols-3 md:grid-cols-6 gap-2 text-center mt-1">
          {[
            ["Views", b.views],
            ["Viewers", b.viewers],
            ["Avg watched", b.avgPct === null ? "—" : `${b.avgPct}%`],
            ["Finished", b.completions],
            ["Likes", b.likes],
            ["Comments", b.comments],
          ].map(([label, value]) => (
            <div key={label as string} className="bg-black/30 rounded-lg py-2">
              <p className="text-white font-black text-base [font-variant-numeric:tabular-nums]">{value}</p>
              <p className="text-gray-500 text-[10px] uppercase tracking-wide font-bold">{label}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-2 mt-auto pt-1">
          <button onClick={onHide} disabled={busy} className="px-3 py-2 rounded-lg text-xs font-bold bg-white/5 text-gray-300 border border-[#2a2a2a] hover:bg-white/10 disabled:opacity-50">
            {hidden ? "Unhide" : "Hide"}
          </button>
          <button onClick={onDelete} disabled={busy} className="px-3 py-2 rounded-lg text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 disabled:opacity-50">
            Delete
          </button>
          {err && <span className="text-red-400 text-xs self-center">{err}</span>}
        </div>
      </div>
    </div>
  )
}
