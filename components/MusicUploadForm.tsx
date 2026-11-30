"use client"
import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { prepareTrackUpload, saveTrack } from "@/app/(admin)/music/actions"
import { waveformFromBuffer } from "@/lib/waveform"

const MOODS = ["soft", "lofi", "upbeat", "cozy", "cinematic", "funny", "romantic", "hype"]

export default function MusicUploadForm() {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [license, setLicense] = useState("CC0")
  const [duration, setDuration] = useState<number | null>(null)

  // Read the song's length in the browser before upload
  const onFile = (f: File | undefined) => {
    setDuration(null)
    if (!f) return
    const a = document.createElement("audio")
    a.preload = "metadata"
    a.onloadedmetadata = () => { setDuration(Math.round(a.duration * 10) / 10); URL.revokeObjectURL(a.src) }
    a.src = URL.createObjectURL(f)
  }

  const submit = async (fd: FormData) => {
    setBusy(true)
    setMsg(null)
    const file = fd.get("file") as File | null
    const title = String(fd.get("title") || "")
    const mood = String(fd.get("mood") || "")
    const lic = String(fd.get("license") || "CC0")
    const credit = String(fd.get("credit") || "")
    if (!file || !file.size) { setBusy(false); setMsg("Choose an audio file"); return }
    if (file.size > 25 * 1024 * 1024) { setBusy(false); setMsg("Keep files under 25 MB"); return }
    if (lic !== "CC0" && !credit.trim()) { setBusy(false); setMsg("This license needs a credit line"); return }
    // Waveform for the app's "which part plays" picker
    const waveform = await file.arrayBuffer().then(b => waveformFromBuffer(b)).catch(() => null)
    const prep = await prepareTrackUpload(title, mood, file.name.split(".").pop() || "mp3")
    if (prep.error || !prep.signedUrl || !prep.path) { setBusy(false); setMsg(prep.error || "Couldn't start upload"); return }
    // Straight to storage (not through Vercel)
    const put = await fetch(prep.signedUrl, { method: "PUT", headers: { "Content-Type": file.type || "audio/mpeg" }, body: file })
    if (!put.ok) { setBusy(false); setMsg("Upload failed. Try again."); return }
    const { error } = await saveTrack({
      path: prep.path, title, mood, license: lic, credit,
      artist: String(fd.get("artist") || ""), sourceUrl: String(fd.get("source_url") || ""), duration, waveform,
    })
    setBusy(false)
    if (error) { setMsg(error); return }
    setMsg("Added ✓")
    formRef.current?.reset()
    setDuration(null)
    router.refresh()
  }

  const field = "w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl px-3 py-2.5 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#e378ac]"
  return (
    <form ref={formRef} action={submit} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-3">
      <div className="md:col-span-2 flex items-center justify-between">
        <p className="text-white font-bold">Add a song</p>
        <p className="text-gray-500 text-xs">Only CC0, CC BY (with credit) or music you own</p>
      </div>
      <label className="md:col-span-2 text-sm text-gray-300">
        Audio file (mp3 or m4a)
        <input name="file" type="file" accept="audio/*" required onChange={e => onFile(e.target.files?.[0])}
          className="block mt-1 text-sm text-gray-400 file:mr-3 file:rounded-lg file:border-0 file:bg-[#e378ac] file:text-white file:px-3 file:py-1.5" />
        {duration !== null && <span className="text-xs text-gray-500">Length: {Math.floor(duration / 60)}:{String(Math.round(duration % 60)).padStart(2, "0")}</span>}
      </label>
      <input name="title" placeholder="Title" required className={field} aria-label="Title" />
      <input name="artist" placeholder="Artist" className={field} aria-label="Artist" />
      <select name="mood" required defaultValue="" className={field} aria-label="Mood">
        <option value="" disabled>Mood…</option>
        {MOODS.map(m => <option key={m} value={m}>{m}</option>)}
      </select>
      <select name="license" value={license} onChange={e => setLicense(e.target.value)} className={field} aria-label="License">
        <option value="CC0">CC0 (no credit needed)</option>
        <option value="CC BY 4.0">CC BY 4.0 (credit shown in app)</option>
        <option value="owned">Owned (bought outright)</option>
      </select>
      {license !== "CC0" && (
        <input name="credit" placeholder='Credit shown in app, e.g. "Song Title" by Kevin MacLeod (incompetech.com), CC BY 4.0' className={`${field} md:col-span-2`} aria-label="Credit" />
      )}
      <input name="source_url" placeholder="Where it's from (link to the license page)" className={`${field} md:col-span-2`} aria-label="Source link" />
      <div className="md:col-span-2 flex items-center gap-3">
        <button disabled={busy} className="px-5 py-2.5 rounded-xl bg-[#e378ac] text-white text-sm font-bold disabled:opacity-50">
          {busy ? "Uploading…" : "Add song"}
        </button>
        {msg && <span className={`text-sm ${msg.startsWith("Added") ? "text-green-400" : "text-red-400"}`}>{msg}</span>}
      </div>
    </form>
  )
}
