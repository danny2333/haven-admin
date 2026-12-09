import { NextRequest, NextResponse } from "next/server"
import { timingSafeEqual } from "crypto"
import { supabase } from "@/lib/supabase"

// Failed attempts are kept in the database (admin_login_attempts), so the
// limit holds across server restarts and every server instance:
// 5 wrong passwords from one address = locked out for 15 minutes, and
// 30 wrong passwords from anywhere in an hour = everyone locked out for the hour,
// EXCEPT addresses that logged in successfully in the last 30 days (so someone
// spamming wrong passwords can't lock the real admin out). Those addresses
// still have the 5-per-15-minutes limit. On Vercel x-real-ip is set by Vercel
// itself, so an attacker can't pretend to be on a trusted address.
const PER_IP = 5, PER_IP_WINDOW_MIN = 15
const GLOBAL = 30, GLOBAL_WINDOW_MIN = 60
const TRUSTED_DAYS = 30

const same = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

export async function POST(req: NextRequest) {
  const ip = (req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown").trim()
  const since = (min: number) => new Date(Date.now() - min * 60 * 1000).toISOString()

  const [{ count: ipFails }, { count: allFails }, { count: ipWins }] = await Promise.all([
    supabase.from("admin_login_attempts").select("id", { count: "exact", head: true }).eq("ip", ip).eq("ok", false).gte("created_at", since(PER_IP_WINDOW_MIN)),
    supabase.from("admin_login_attempts").select("id", { count: "exact", head: true }).eq("ok", false).gte("created_at", since(GLOBAL_WINDOW_MIN)),
    supabase.from("admin_login_attempts").select("id", { count: "exact", head: true }).eq("ip", ip).eq("ok", true).gte("created_at", since(TRUSTED_DAYS * 24 * 60)),
  ])
  const trusted = ip !== "unknown" && (ipWins ?? 0) > 0
  if ((ipFails ?? 0) >= PER_IP || (!trusted && (allFails ?? 0) >= GLOBAL)) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 })
  }

  const { password } = await req.json().catch(() => ({ password: "" }))
  const expected = process.env.ADMIN_PASSWORD || ""

  if (!expected || typeof password !== "string" || !same(password, expected)) {
    await supabase.from("admin_login_attempts").insert({ ip, ok: false })
    return NextResponse.json({ error: "Wrong password" }, { status: 401 })
  }

  await supabase.from("admin_login_attempts").insert({ ip, ok: true })

  const res = NextResponse.json({ ok: true })
  res.cookies.set("haven_admin", process.env.ADMIN_SESSION_TOKEN ?? "authenticated", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  })
  return res
}
