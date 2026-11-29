"use client"
import { useState } from "react"
import { deleteTrack, setTrackActive } from "@/app/(admin)/music/actions"

export default function MusicTrackRow({ t, uses }: { t: any; uses: number }) {
  const [active, setActive] = useState<boolean>(t.active)
  const [gone, setGone] = useState(false)
  const [busy, setBusy] = useState(false)
  if (gone) return null
  const mins = t.duration ? `${Math.floor(t.duration / 60)}:${String(Math.round(t.duration % 60)).padStart(2, "0")}` : "—"
  return (
    <div className={`flex flex-wrap items-center gap-3 px-5 py-3 border-b border-[#1f1f1f] last:border-0 text-sm ${active ? "" : "opacity-50"}`}>
      <div className="min-w-[180px] flex-1">
        <p className="text-white font-semibold">{t.title}</p>
        <p className="text-gray-500 text-xs">{t.artist || "—"} · {t.mood} · {mins}</p>
        {t.credit && <p className="text-gray-600 text-[11px] mt-0.5">{t.credit}</p>}
      </div>
      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/5 text-gray-300">{t.license}</span>
      <span className="text-xs text-gray-400 w-16 text-right">{uses} use{uses === 1 ? "" : "s"}</span>
      <audio src={t.url} controls preload="none" className="h-8 max-w-[220px]" />
      {t.source_url && <a href={t.source_url} target="_blank" rel="noreferrer" className="text-xs text-[#e378ac] hover:underline">source</a>}
      <button disabled={busy} onClick={async () => { setBusy(true); const { error } = await setTrackActive(t.id, !active); setBusy(false); if (!error) setActive(!active) }}
        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white/5 text-gray-300 border border-[#2a2a2a] disabled:opacity-50">
        {active ? "Hide" : "Show"}
      </button>
      <button disabled={busy} onClick={async () => { if (!confirm(`Delete "${t.title}"? Peeks using it will play without the song.`)) return; setBusy(true); const { error } = await deleteTrack(t.id, t.url); setBusy(false); if (!error) setGone(true) }}
        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/30 disabled:opacity-50">
        Delete
      </button>
    </div>
  )
}
