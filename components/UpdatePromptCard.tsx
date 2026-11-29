"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { setUpdatePrompt } from "@/app/(admin)/settings/actions"

export default function UpdatePromptCard({
  initialEnabled,
  initialVersion,
  initialMessage,
}: {
  initialEnabled: boolean
  initialVersion: string
  initialMessage: string
}) {
  const router = useRouter()
  const [enabled, setEnabled] = useState(initialEnabled)
  const [version, setVersion] = useState(initialVersion)
  const [message, setMessage] = useState(initialMessage)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const validVersion = /^\d+(\.\d+){0,2}$/.test(version.trim())

  const save = async (nextEnabled: boolean) => {
    if (nextEnabled && !validVersion) { setError("Enter the App Store version, like 3.3.0"); return }
    setSubmitting(true)
    setError(null)
    setSaved(false)
    const { error } = await setUpdatePrompt(nextEnabled, version, message)
    setSubmitting(false)
    if (error) { setError(error); return }
    setEnabled(nextEnabled)
    setSaved(true)
    router.refresh()
  }

  return (
    <div className={`bg-[#1a1a1a] border rounded-2xl p-6 ${enabled ? "border-[#e378ac]/40" : "border-[#2a2a2a]"}`}>
      <div className="flex items-center justify-between mb-1">
        <p className="font-bold text-white">Update Pop-up</p>
        <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${enabled ? "bg-[#e378ac]/15 text-[#e378ac]" : "bg-white/5 text-gray-500"}`}>
          {enabled ? "On" : "Off"}
        </span>
      </div>
      <p className="text-gray-500 text-sm mb-4">
        Tells people on an older version to update, with a button to the App Store. Shows the next time they
        open the app; if they tap Later it reminds them again on an open the next day, until they update.
        Anyone already on this version never sees it.
      </p>

      <label htmlFor="update-version" className="block text-gray-400 text-xs font-bold uppercase tracking-wide mb-1.5">
        Latest App Store version
      </label>
      <input
        id="update-version"
        value={version}
        onChange={e => setVersion(e.target.value)}
        disabled={submitting}
        placeholder="3.3.0"
        className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#e378ac] transition mb-4 disabled:opacity-50"
      />

      <label htmlFor="update-message" className="block text-gray-400 text-xs font-bold uppercase tracking-wide mb-1.5">
        Message
      </label>
      <textarea
        id="update-message"
        value={message}
        onChange={e => setMessage(e.target.value)}
        disabled={submitting}
        rows={2}
        placeholder="We've made some improvements. Update now to get the latest Haven."
        className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#e378ac] transition resize-none mb-4 disabled:opacity-50"
      />

      <div className="flex gap-2">
        <button
          onClick={() => save(!enabled)}
          disabled={submitting}
          className={`flex-1 py-3 rounded-xl text-sm font-bold transition disabled:opacity-50 ${
            enabled
              ? "bg-white/5 hover:bg-white/10 text-gray-300 border border-[#2a2a2a]"
              : "bg-[#e378ac] hover:bg-[#d4609a] text-white"
          }`}
        >
          {submitting ? "Saving…" : enabled ? "Turn off" : "Turn on"}
        </button>
        {enabled && (
          <button
            onClick={() => save(true)}
            disabled={submitting}
            className="px-5 py-3 rounded-xl text-sm font-bold bg-[#e378ac]/10 text-[#e378ac] border border-[#e378ac]/30 hover:bg-[#e378ac]/20 transition disabled:opacity-50"
          >
            Save changes
          </button>
        )}
      </div>
      {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
      {saved && !error && <p className="text-green-400 text-xs mt-2">Saved</p>}
    </div>
  )
}
