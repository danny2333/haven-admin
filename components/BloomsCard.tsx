"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { setBloomsSettings } from "@/app/(admin)/settings/actions"

export default function BloomsCard({ initialEnabled, initialTesters }: { initialEnabled: boolean; initialTesters: string }) {
  const router = useRouter()
  const [enabled, setEnabled] = useState(initialEnabled)
  const [testers, setTesters] = useState(initialTesters)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  const save = async (nextEnabled: boolean) => {
    if (nextEnabled && !enabled && !confirm("Turn Blooms on for everyone? Every member will be able to post videos.")) return
    setBusy(true)
    setMsg(null)
    const { error } = await setBloomsSettings(nextEnabled, testers)
    setBusy(false)
    if (error) { setMsg(error); return }
    setEnabled(nextEnabled)
    setMsg("Saved")
    router.refresh()
  }

  return (
    <div className={`bg-[#1a1a1a] border rounded-2xl p-6 ${enabled ? "border-[#e378ac]/40" : "border-[#2a2a2a]"}`}>
      <div className="flex items-center justify-between mb-1">
        <p className="font-bold text-white">
          <span style={{ fontFamily: "Poppins, system-ui, sans-serif" }} className="lowercase">blooms</span> (videos)
        </p>
        <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${enabled ? "bg-[#e378ac]/15 text-[#e378ac]" : "bg-white/5 text-gray-400"}`}>
          {enabled ? "Everyone can post" : "Soft launch"}
        </span>
      </div>
      <p className="text-gray-500 text-sm mb-4">
        Everyone can always watch Blooms. While this is off, only ambassadors and the testers below can post them.
        Takes effect within about a minute.
      </p>

      <label htmlFor="blooms-testers" className="block text-gray-400 text-xs font-bold uppercase tracking-wide mb-1.5">
        Testers (usernames)
      </label>
      <textarea
        id="blooms-testers"
        value={testers}
        onChange={e => setTesters(e.target.value)}
        disabled={busy}
        rows={2}
        placeholder="havenofficial, testuser5"
        className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#e378ac] transition resize-none mb-4 disabled:opacity-50"
      />

      <div className="flex gap-2">
        <button
          onClick={() => save(!enabled)}
          disabled={busy}
          className={`flex-1 py-3 rounded-xl text-sm font-bold transition disabled:opacity-50 ${
            enabled ? "bg-white/5 hover:bg-white/10 text-gray-300 border border-[#2a2a2a]" : "bg-[#e378ac] hover:bg-[#d4609a] text-white"
          }`}
        >
          {busy ? "Saving…" : enabled ? "Back to soft launch" : "Turn on for everyone"}
        </button>
        <button
          onClick={() => save(enabled)}
          disabled={busy}
          className="px-5 py-3 rounded-xl text-sm font-bold bg-[#e378ac]/10 text-[#e378ac] border border-[#e378ac]/30 hover:bg-[#e378ac]/20 transition disabled:opacity-50"
        >
          Save testers
        </button>
      </div>
      {msg && <p className={`text-xs mt-2 ${msg === "Saved" ? "text-green-400" : "text-red-400"}`}>{msg}</p>}
    </div>
  )
}
