import { NextRequest, NextResponse } from "next/server"

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Let login page through
  if (pathname.startsWith("/login")) return NextResponse.next()

  // Public: invite landing pages + the icons their link previews use
  if (pathname.startsWith("/join/")) return NextResponse.next()
  // Public share pages (Instagram cards) + Universal Links file
  if (pathname.startsWith("/u/") || pathname.startsWith("/p/")) return NextResponse.next()
  // Public: "Verify my email" landing page from the signup email
  if (pathname === "/verify") return NextResponse.next()
  if (pathname === "/aasa" || pathname === "/.well-known/apple-app-site-association") return NextResponse.next()
  if (["/icon-512", "/icon-192", "/apple-icon", "/icon"].includes(pathname)) return NextResponse.next()
  // Public: the shareable app link, the landing page, and the link-preview card
  if (pathname === "/app" || pathname === "/welcome" || pathname === "/og-card") return NextResponse.next()
  // Public: Terms of Service + Privacy Policy (linked from the app and the App Store)
  if (pathname === "/terms" || pathname === "/privacy" || pathname === "/support") return NextResponse.next()
  // Public: images used by the public pages (public/screens)
  if (pathname.startsWith("/screens/")) return NextResponse.next()

  // Check for admin session cookie — fail closed if env var is missing
  const session = req.cookies.get("haven_admin")?.value
  const validToken = process.env.ADMIN_SESSION_TOKEN
  if (!validToken || session !== validToken) {
    // The bare domain is Haven's public front door, not the admin login
    if (pathname === "/") return NextResponse.rewrite(new URL("/welcome", req.url))
    return NextResponse.redirect(new URL("/login", req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api).*)"],
}
