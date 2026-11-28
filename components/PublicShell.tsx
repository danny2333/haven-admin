// Shared frame for public share pages: soft pink page, lowercase Poppins
// "haven" wordmark, and the two app buttons.
import { APP_STORE_URL } from "@/lib/publicShare"

export const WORDMARK_FONT =
  "https://fonts.googleapis.com/css2?family=Poppins:wght@700&family=Fraunces:ital,opsz,wght@1,9..144,600&family=Lora:wght@400;500&display=swap"

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-bold lowercase tracking-tight ${className}`} style={{ fontFamily: "Poppins, system-ui, sans-serif" }}>
      haven
    </span>
  )
}

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-[100dvh] w-full bg-[radial-gradient(120%_60%_at_50%_0%,#ffd6e8_0%,#fbe9f1_45%,#f8e2ec_100%)] text-[#2a1620] flex justify-center px-5 py-10">
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href={WORDMARK_FONT} />
      <div className="w-full max-w-sm flex flex-col items-center text-center">{children}</div>
    </main>
  )
}

export function AppButtons({ openHref, openLabel }: { openHref: string; openLabel: React.ReactNode }) {
  return (
    <div className="w-full flex flex-col gap-3 mt-8">
      <a
        href={openHref}
        className="w-full h-14 rounded-2xl bg-[#e378ac] text-white text-base font-extrabold flex items-center justify-center gap-1.5 shadow-[0_8px_24px_rgba(227,120,172,0.35)] active:scale-[0.98] transition"
      >
        {openLabel}
      </a>
      <a
        href={APP_STORE_URL}
        className="w-full h-12 rounded-xl bg-[#2a1620] text-white text-sm font-bold flex items-center justify-center gap-1.5"
      >
        Don&apos;t have it? Get <Wordmark /> on the App Store
      </a>
      <p className="text-xs text-[#8a7480] leading-relaxed mt-1">
        <Wordmark /> is invite-only. New here? Ask a friend on Haven for an invite, or request one in the app.
      </p>
    </div>
  )
}

export function Footer() {
  return (
    <p className="text-[#b39aa7] text-xs mt-10">
      <Wordmark /> · for women, invite-only
    </p>
  )
}
