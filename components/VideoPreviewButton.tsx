"use client"
// A post's video (Peek): an inline portrait player, or a thumbnail that opens
// one in a pop-up. Plays straight from Bunny, same as the app.
import { useEffect, useState } from "react"
import { fmtSeconds, peekEmbedUrl, peekThumbUrl } from "@/lib/peeks"

/** Portrait (9:16) player that starts playing */
export function VideoEmbed({ videoId, title = "Video", className = "" }: { videoId: string; title?: string; className?: string }) {
  return (
    <div className={`relative w-full aspect-[9/16] rounded-2xl overflow-hidden bg-black border border-[#2a2a2a] ${className}`}>
      <iframe
        src={peekEmbedUrl(videoId)}
        className="absolute inset-0 w-full h-full border-0"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        title={title}
      />
    </div>
  )
}

/** Small thumbnail with ▶ and length; click -> plays in a pop-up */
export default function VideoPreviewButton({ videoId, duration, label = "Video", size = 56 }: { videoId: string; duration?: number | null; label?: string; size?: number }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false) }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])
  const len = fmtSeconds(duration)
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="relative block rounded-xl overflow-hidden bg-black group shrink-0 border border-[#2a2a2a]"
        style={{ width: size, height: Math.round(size * 16 / 9) }}
        aria-label={`Play ${label.toLowerCase()}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={peekThumbUrl(videoId)} alt="" loading="lazy" className="w-full h-full object-cover" />
        <span className="absolute inset-0 flex items-center justify-center text-white text-lg bg-black/25 group-hover:bg-black/45 transition">▶</span>
        {len && <span className="absolute bottom-1 left-1 bg-black/70 text-white text-[9px] font-bold rounded px-1">{len}</span>}
      </button>
      {open && (
        <div className="fixed inset-0 bg-black/85 z-[60] flex items-center justify-center p-6" onClick={() => setOpen(false)}>
          <div className="w-full max-w-[380px]" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-white font-bold text-sm">{label}{len ? ` · ${len}` : ""}</span>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-white text-lg leading-none" aria-label="Close">✕</button>
            </div>
            <VideoEmbed videoId={videoId} title={label} />
            <a href="/admin/blooms" className="block text-center text-[#e378ac] text-xs font-bold mt-3 hover:underline">Manage in Peeks →</a>
          </div>
        </div>
      )}
    </>
  )
}
