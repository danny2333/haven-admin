"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { setEmergencyReadOnly, setMaintenanceExempt, setMaintenanceMode } from "@/app/admin/settings/actions"

export default function MaintenanceModeCard({
  initialEnabled,
  initialMessage,
  initialExempt,
  initialReadOnly,
}: {
  initialEnabled: boolean
  initialMessage: string
  initialExempt: string
  initialReadOnly: boolean
}) {
  const router = useRouter()
  const [enabled, setEnabled] = useState(initialEnabled)
  const [message, setMessage] = useState(initialMessage)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [exempt, setExempt] = useState(initialExempt)
  const [exemptSaved, setExemptSaved] = useState(false)
  const [readOnly, setReadOnly] = useState(initialReadOnly)
  const exemptNames = exempt.split(/[\s,]+/).map(x => x.replace(/^@/, "").trim()).filter(Boolean)
  const exemptText = exemptNames.length ? exemptNames.map(n => "@" + n).join(", ") : "nobody"

  const saveExempt = async () => {
    setError(null)
    const { error } = await setMaintenanceExempt(exempt)
    if (error) { setError(error); return }
    setExemptSaved(true); setTimeout(() => setExemptSaved(false), 1500)
  }

  const toggleReadOnly = async () => {
    const next = !readOnly
    if (!confirm(next
      ? `Make Haven read-only? Nobody can post, comment, message or add to stories until you switch it off (except ${exemptText}). People can still browse.`
      : "Turn read-only off and let everyone post again?")) return
    setSubmitting(true); setError(null)
    const { error } = await setEmergencyReadOnly(next)
    setSubmitting(false)
    if (error) { setError(error); return }
    setReadOnly(next)
    router.refresh()
  }

  const toggle = async () => {
    const next = !enabled
    const verb = next ? "lock Haven down" : "unlock Haven"
    if (!confirm(`Are you sure you want to ${verb}? Everyone sees it within about a minute, except ${exemptText}.`)) return
    setSubmitting(true)
    setError(null)
    const { error } = await setMaintenanceMode(next, message)
    setSubmitting(false)
    if (error) { setError(error); return }
    setEnabled(next)
    router.refresh()
  }

  const saveMessage = async () => {
    setSubmitting(true)
    setError(null)
    const { error } = await setMaintenanceMode(enabled, message)
    setSubmitting(false)
    if (error) setError(error)
  }

  return (
    <div className={`bg-[#1a1a1a] border rounded-2xl p-6 ${enabled ? "border-red-500/40" : "border-[#2a2a2a]"}`}>
      <div className="flex items-center justify-between mb-1">
        <p className="font-bold text-white">Emergency Lockdown</p>
        <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${enabled ? "bg-red-500/15 text-red-400" : "bg-green-400/10 text-green-400"}`}>
          {enabled ? "🔒 LOCKED DOWN" : "Live"}
        </span>
      </div>
      <p className="text-gray-500 text-sm mb-4">
        Blocks everyone from using the app and shows them the message below instead. Reaches people
        already in the app within about a minute, and lets them straight back in when you unlock.
        People on the exempt list can still get in to look around.
      </p>

      <textarea
        value={message}
        onChange={e => setMessage(e.target.value)}
        onBlur={saveMessage}
        disabled={submitting}
        rows={3}
        placeholder="Message shown to locked-out users…"
        className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#e378ac] transition resize-none mb-4 disabled:opacity-50"
      />

      <button
        onClick={toggle}
        disabled={submitting}
        className={`w-full py-3 rounded-xl text-sm font-bold transition disabled:opacity-50 ${
          enabled
            ? "bg-green-400/10 hover:bg-green-400/20 text-green-400 border border-green-400/30"
            : "bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30"
        }`}
      >
        {submitting ? "Working…" : enabled ? "Unlock Haven" : "Lock Haven down"}
      </button>

      {/* Exempt list */}
      <div className="mt-5">
        <p className="text-gray-400 text-xs font-bold uppercase tracking-wide mb-2">
          Can still get in {exemptSaved && <span className="text-green-400 normal-case font-semibold ml-1">Saved ✓</span>}
        </p>
        <input
          value={exempt}
          onChange={e => setExempt(e.target.value)}
          onBlur={saveExempt}
          placeholder="testuser5, havenofficial"
          className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#e378ac] transition"
        />
        <p className="text-gray-600 text-xs mt-1.5">Usernames, separated by commas. Applies to the lockdown and to read-only.</p>
      </div>

      {/* Emergency read-only */}
      <div className={`mt-5 rounded-xl border p-4 ${readOnly ? "border-amber-400/40 bg-amber-400/5" : "border-[#2a2a2a]"}`}>
        <div className="flex items-center justify-between mb-1">
          <p className="font-bold text-white text-sm">Emergency read-only</p>
          <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${readOnly ? "bg-amber-400/15 text-amber-300" : "bg-green-400/10 text-green-400"}`}>
            {readOnly ? "READ-ONLY" : "Off"}
          </span>
        </div>
        <p className="text-gray-500 text-xs mb-3">
          Stops new posts, Peeks, stories, comments, messages and circle posts at the database, instantly, on every app
          version. People can still open Haven, browse, like, report and block. Use it if something is being abused.
        </p>
        <button
          onClick={toggleReadOnly}
          disabled={submitting}
          className={`w-full py-2.5 rounded-xl text-sm font-bold transition disabled:opacity-50 ${
            readOnly
              ? "bg-green-400/10 hover:bg-green-400/20 text-green-400 border border-green-400/30"
              : "bg-amber-400/10 hover:bg-amber-400/20 text-amber-300 border border-amber-400/30"
          }`}
        >
          {submitting ? "Working…" : readOnly ? "Turn read-only off" : "Make Haven read-only"}
        </button>
      </div>

      {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
    </div>
  )
}
