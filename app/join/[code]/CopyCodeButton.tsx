"use client"
import { useState } from "react"

export default function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="w-full h-12 rounded-xl border-2 border-dashed border-[#e378ac] text-[#c0547a] font-mono text-lg font-extrabold tracking-[0.2em] flex items-center justify-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e378ac]"
      aria-label={`Copy invite code ${code}`}
    >
      {code}
      <span className="font-sans text-xs tracking-normal font-bold text-[#8a7480]">{copied ? "Copied!" : "Tap to copy"}</span>
    </button>
  )
}
