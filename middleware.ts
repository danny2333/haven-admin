import { NextRequest, NextResponse } from "next/server"

// The admin lives at havenforwomen.net/admin (behind the admin login).
// Everything else on havenforwomen.net is the public site: landing page,
// support, terms, privacy, invite + share links.
const OLD_ADMIN_ROUTES = new Set([
  "activity", "ambassadors", "analytics", "announcements", "blooms", "broadcast", "codes", "communities",
  "crashes", "dailies", "daily", "journal", "music", "posts", "referrals", "reports", "requests",
  "settings", "system-health", "users", "waitlist",
])

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl
  const first = pathname.split("/")[1] || ""

  // Old admin links / bookmarks (/users/…, /reports…) now live under /admin
  if (OLD_ADMIN_ROUTES.has(first)) {
    return NextResponse.redirect(new URL(`/admin${pathname}${search}`, req.url))
  }

  // Admin: needs the admin session cookie (fail closed if the env var is missing)
  if (first === "admin") {
    const session = req.cookies.get("haven_admin")?.value
    const validToken = process.env.ADMIN_SESSION_TOKEN
    if (!validToken || session !== validToken) {
      const login = new URL("/login", req.url)
      login.searchParams.set("next", pathname + search)
      return NextResponse.redirect(login)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api).*)"],
}
