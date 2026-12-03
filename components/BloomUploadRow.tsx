"use client"
import Link from "next/link"
import { useState } from "react"
import { deleteBloom, recheckBloomUpload } from "@/app/admin/blooms/actions"

const STATUS_STYLE: Record<string, string> = {
  uploading: "bg-blue-400/10 text-blue-400",
  processing: "bg-yellow-400/10 text-yellow-400",
  publishing: "bg-yellow-400/10 text-yellow-400",
  failed: "bg-red-500/10 text-red-400",
}

export default function BloomUploadRow({ u }: { u: { videoId: string; username: string | null; userId: string; status: string; caption: string; createdLabel: string; ageMin: number } }) {
  const [status, setStatus] = useState(u.status)
  const [busy, setBusy] = useState(false)
  const [gone, setGone] = useState(false)
  const stuck = status !== "failed" && u.ageMin > 15

  const recheck = async () => {
    setBusy(true)
    const r = await recheckBloomUpload(u.videoId)
    setBusy(false)
    if (r.status) setStatus(r.status)
  }
  const remove = async () => {
    if (!confirm("Remove this upload and its video from Bunny?")) return
    setBusy(true)
    const { error } = await deleteBloom(u.videoId)
    setBusy(false)
    if (!error) setGone(true)
  }
  if (gone) return null

  return (
    <div className="flex items-center gap-3 px-5 py-3 border-b border-[#1f1f1f] last:border-0 text-sm">
      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${STATUS_STYLE[status] ?? "bg-white/5 text-gray-400"}`}>{status}</span>
      {stuck && <span className="text-[11px] font-bold text-orange-400">stuck</span>}
      <Link href={`/admin/users/${u.userId}`} className="text-[#e378ac] font-semibold hover:underline">@{u.username ?? "unknown"}</Link>
      <span className="text-gray-500 truncate flex-1">{u.caption || "—"}</span>
      <span className="text-gray-600 text-xs whitespace-nowrap">{u.createdLabel}</span>
      {status !== "failed" && (
        <button onClick={recheck} disabled={busy} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white/5 text-gray-300 border border-[#2a2a2a] hover:bg-white/10 disabled:opacity-50">Check now</button>
      )}
      <button onClick={remove} disabled={busy} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/30 disabled:opacity-50">Remove</button>
    </div>
  )
}
