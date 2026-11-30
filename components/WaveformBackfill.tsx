"use client"
// Makes waveforms (for the app's "which part plays" picker) for songs that
// don't have one yet. Runs in this browser: downloads each song, measures it.
import { useState } from "react"
import { useRouter } from "next/navigation"
import { setTrackWaveform } from "@/app/(admin)/music/actions"
import { waveformFromUrl } from "@/lib/waveform"

export default function WaveformBackfill({ tracks }: { tracks: { id: string; title: string; url: string }[] }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(0)
  const [msg, setMsg] = useState<string | null>(null)
  if (!tracks.length && !msg) return null

  const run = async () => {
    setBusy(true)
    setMsg(null)
    setDone(0)
    let failed = 0
    for (const t of tracks) {
      try {
        const wave = await waveformFromUrl(t.url)
        const { error } = await setTrackWaveform(t.id, wave)
        if (error) { setMsg(error); setBusy(false); return }
      } catch {
        failed++
      }
      setDone(d => d + 1)
    }
    setBusy(false)
    setMsg(failed ? `Done, ${failed} song${failed === 1 ? "" : "s"} couldn't be read` : "All songs have waveforms ✓")
    router.refresh()
  }

  return (
    <div className="mt-6 bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-5 flex flex-wrap items-center gap-3">
      <div className="flex-1 min-w-[220px]">
        <p className="text-white font-bold text-sm">Song waveforms</p>
        <p className="text-gray-500 text-xs">
          {tracks.length
            ? `${tracks.length} song${tracks.length === 1 ? "" : "s"} still need one, so the app can show the "drag to choose the part" waveform.`
            : "Every song has one."}
        </p>
      </div>
      {tracks.length > 0 && (
        <button onClick={run} disabled={busy} className="px-4 py-2 rounded-xl bg-[#e378ac] text-white text-sm font-bold disabled:opacity-50">
          {busy ? `Making waveforms… ${done}/${tracks.length}` : "Make waveforms"}
        </button>
      )}
      {msg && <span className={`text-sm ${msg.includes("✓") ? "text-green-400" : "text-red-400"}`}>{msg}</span>}
    </div>
  )
}
