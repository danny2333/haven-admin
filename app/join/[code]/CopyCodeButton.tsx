"use client"
import { useRef, useState } from "react"

// Copies the invite code. navigator.clipboard is blocked in some in-app
// browsers (Instagram, TikTok, Messenger), so fall back to the older
// execCommand copy, and if both fail, select the code so a long-press copies it.
export default function CopyCodeButton({ code }: { code: string }) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle")
  const codeRef = useRef<HTMLSpanElement>(null)

  const legacyCopy = () => {
    const ta = document.createElement("textarea")
    ta.value = code
    ta.setAttribute("readonly", "")
    ta.style.position = "fixed"
    ta.style.top = "0"
    ta.style.left = "0"
    ta.style.opacity = "0"
    ta.style.fontSize = "16px" // stops iOS zooming in
    document.body.appendChild(ta)
    ta.focus()
    ta.select()
    ta.setSelectionRange(0, code.length) // iOS needs an explicit range
    let ok = false
    try { ok = document.execCommand("copy") } catch { ok = false }
    document.body.removeChild(ta)
    return ok
  }

  const selectCode = () => {
    const el = codeRef.current
    if (!el) return
    const range = document.createRange()
    range.selectNodeContents(el)
    const sel = window.getSelection()
    sel?.removeAllRanges()
    sel?.addRange(range)
  }

  const copy = async () => {
    let ok = false
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code)
        ok = true
      }
    } catch { ok = false }
    if (!ok) ok = legacyCopy()
    if (ok) {
      setState("copied")
      setTimeout(() => setState("idle"), 2200)
    } else {
      setState("manual")
      selectCode()
    }
  }

  return (
    <div className="w-full flex flex-col gap-1.5">
      <button
        type="button"
        onClick={copy}
        className={`w-full h-12 rounded-xl border-2 border-dashed font-mono text-lg font-extrabold tracking-[0.2em] flex items-center justify-center gap-3 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e378ac] ${
          state === "copied" ? "border-emerald-400 bg-emerald-50 text-emerald-700" : "border-[#e378ac] text-[#c0547a]"
        }`}
        aria-label={`Copy invite code ${code}`}
        aria-live="polite"
      >
        <span ref={codeRef} className="select-all">{code}</span>
        <span className="font-sans text-xs tracking-normal font-bold text-[#8a7480]">
          {state === "copied" ? "Copied ✓" : "Tap to copy"}
        </span>
      </button>
      {state === "manual" && (
        <p className="text-xs text-[#8a7480]">Press and hold the code to copy it, then paste it in the app.</p>
      )}
    </div>
  )
}
