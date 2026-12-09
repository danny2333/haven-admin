import { NextRequest } from "next/server"
import { cookies } from "next/headers"

export function isAdminAuthed(req: NextRequest): boolean {
  const session = req.cookies.get("haven_admin")?.value
  const validToken = process.env.ADMIN_SESSION_TOKEN
  return !!validToken && session === validToken
}

// For server actions (ban, delete, settings...): they're already behind the
// /admin login wall, but each one checks again itself, so an action can never
// run for someone who isn't signed in as admin, however it's reached.
export async function requireAdmin(): Promise<void> {
  const validToken = process.env.ADMIN_SESSION_TOKEN
  if (!validToken || cookies().get("haven_admin")?.value !== validToken) {
    throw new Error("Not authorized")
  }
}

export function isWebhookAuthed(req: NextRequest): boolean {
  const secret = req.headers.get("x-webhook-secret")
  const validSecret = process.env.WEBHOOK_SECRET
  return !!validSecret && secret === validSecret
}
