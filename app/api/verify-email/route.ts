// POST /api/verify-email { token_hash, type }
// Confirms a Haven signup from the "Verify my email" button. Called by the
// /verify page AFTER it opens in a browser (not on the link itself), so email
// security scanners that pre-load links don't use the one-time token up.
import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

export const dynamic = "force-dynamic"

const TYPES = new Set(["signup", "email"])

export async function POST(req: NextRequest) {
  let body: { token_hash?: unknown; type?: unknown } = {}
  try { body = await req.json() } catch {}
  const tokenHash = typeof body.token_hash === "string" ? body.token_hash.trim() : ""
  const type = typeof body.type === "string" && TYPES.has(body.type) ? body.type : "signup"
  if (!/^[A-Za-z0-9_-]{16,200}$/.test(tokenHash)) {
    return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 })
  }

  // Throwaway client: we only need the confirmation, never keep the session here
  const sb = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
  const { data, error } = await sb.auth.verifyOtp({ token_hash: tokenHash, type: type as "signup" | "email" })
  if (error || !data?.user) {
    const msg = (error?.message || "").toLowerCase()
    const reason = msg.includes("expired") || msg.includes("invalid") ? "expired" : "failed"
    return NextResponse.json({ ok: false, reason }, { status: 200 })
  }
  return NextResponse.json({ ok: true })
}
