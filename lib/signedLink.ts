import { createHmac, timingSafeEqual } from "crypto"

// Signs a user id for links in emails (unsubscribe), so a link only works for
// the person it was sent to -- nobody can unsubscribe someone else by
// changing the id in the URL.
const key = () => process.env.LINK_SIGNING_SECRET || process.env.WEBHOOK_SECRET || process.env.ADMIN_SESSION_TOKEN || ""

export function signUserId(userId: string): string {
  return createHmac("sha256", key()).update(`unsub:${userId}`).digest("base64url").slice(0, 32)
}

export function checkUserSig(userId: string, sig: string | null): boolean {
  if (!key() || !sig) return false
  const want = Buffer.from(signUserId(userId))
  const got = Buffer.from(sig)
  return want.length === got.length && timingSafeEqual(want, got)
}
