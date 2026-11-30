"use client"
// Behind the "Verify my email" button in Haven's signup email.
//
// It does NOT use the one-time token by itself: it hands it to the Haven app
// (haven://verify-email?token_hash=...), and the app verifies and carries on.
// That keeps older app versions (3.1-3.3, code-only screen) working: their
// 6-digit code is still valid because nothing used it up.
// Only "Verify here instead" (for a computer / another device) uses it here.
import { useEffect, useRef, useState } from "react"

type State = "ready" | "verifying" | "done" | "expired" | "failed"

export default function VerifyClient({ tokenHash, type }: { tokenHash: string; type: string }) {
  const [state, setState] = useState<State>(tokenHash ? "ready" : "expired")
  const tried = useRef(false)
  const appLink = `haven://verify-email?token_hash=${encodeURIComponent(tokenHash)}&type=${encodeURIComponent(type)}`

  // Try to open the app straight away (the button is there if the browser asks first)
  useEffect(() => {
    if (!tokenHash || tried.current) return
    tried.current = true
    const t = setTimeout(() => { window.location.href = appLink }, 350)
    return () => clearTimeout(t)
  }, [tokenHash, appLink])

  const verifyHere = async () => {
    setState("verifying")
    try {
      const res = await fetch("/api/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token_hash: tokenHash, type }),
      }).then(r => r.json())
      if (res?.ok) setState("done")
      else setState(res?.reason === "expired" ? "expired" : "failed")
    } catch {
      setState("failed")
    }
  }

  const btn = "w-full h-14 rounded-2xl bg-[#e378ac] text-white text-base font-extrabold flex items-center justify-center shadow-[0_8px_24px_rgba(227,120,172,0.35)] active:scale-[0.98] transition focus:outline-none focus-visible:ring-4 focus-visible:ring-[#e378ac]/40"

  return (
    <main className="min-h-[100dvh] w-full bg-[#fdf6f9] text-[#2a1620] flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-sm flex flex-col items-center text-center" aria-live="polite">
        <div
          className={`w-20 h-20 rounded-full flex items-center justify-center text-4xl mb-5 ${state === "done" ? "bg-[#e378ac] text-white" : "bg-[#f6d3e4]"}`}
          aria-hidden="true"
        >
          {state === "verifying" ? (
            <span className="block w-8 h-8 rounded-full border-[3px] border-[#e378ac] border-t-transparent animate-spin motion-reduce:animate-none" />
          ) : state === "done" ? "✓" : "🌸"}
        </div>

        {state === "ready" && (
          <>
            <p className="text-[#c0547a] text-xs font-bold uppercase tracking-[0.18em] mb-2">Almost there</p>
            <h1 className="text-3xl font-black leading-tight mb-3 [text-wrap:balance]">Finish in the Haven app</h1>
            <p className="text-[#6b5560] text-base leading-relaxed mb-8 max-w-[30ch]">
              Tap below and Haven verifies your email and takes you in.
            </p>
            <a href={appLink} className={btn}>Open Haven</a>

            <div className="w-full rounded-2xl bg-white border border-[#f1dbe6] p-4 mt-6 flex flex-col gap-3 text-left">
              <p className="text-sm font-bold">On a computer or another device?</p>
              <p className="text-xs text-[#8a7480] leading-relaxed">
                Type the 6-digit code from the same email into Haven on your phone, or verify right here:
              </p>
              <button
                onClick={verifyHere}
                className="w-full h-12 rounded-xl bg-[#2a1620] text-white text-sm font-bold focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2a1620]/30"
              >
                Verify here instead
              </button>
            </div>
          </>
        )}

        {state === "verifying" && (
          <>
            <h1 className="text-2xl font-black leading-tight mb-3">Verifying your email…</h1>
            <p className="text-[#6b5560] text-base leading-relaxed">This only takes a second.</p>
          </>
        )}

        {state === "done" && (
          <>
            <p className="text-[#c0547a] text-xs font-bold uppercase tracking-[0.18em] mb-2">Email verified</p>
            <h1 className="text-3xl font-black leading-tight mb-3 [text-wrap:balance]">You&apos;re verified 🌸</h1>
            <p className="text-[#6b5560] text-base leading-relaxed mb-4 max-w-[32ch]">
              Go back to Haven on your phone. It carries on by itself.
            </p>
            <p className="text-[#8a7480] text-xs leading-relaxed max-w-[34ch]">
              If Haven is still asking for a code, tap <b>Sign in instead</b> there and sign in with your email and password.
            </p>
          </>
        )}

        {(state === "expired" || state === "failed") && (
          <>
            <h1 className="text-2xl font-black leading-tight mb-3 [text-wrap:balance]">
              {state === "expired" ? "This link has expired or was already used" : "We couldn't verify you just now"}
            </h1>
            <p className="text-[#6b5560] text-base leading-relaxed mb-8 max-w-[32ch]">
              {state === "expired"
                ? "If you already verified, just open Haven. Otherwise type the 6-digit code from the email into the app, or tap “Resend code” there for a fresh one."
                : "Check your connection and try again, or type the 6-digit code from the email into the app."}
            </p>
            <a href="haven://verify-email" className={btn}>Open Haven</a>
          </>
        )}

        <p className="text-[#b39aa7] text-xs mt-10">haven · for women, invite-only</p>
      </div>
    </main>
  )
}
