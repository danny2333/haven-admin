"use server"

import { requireAdmin } from "@/lib/auth"
import { supabase } from "@/lib/supabase"
import { revalidatePath } from "next/cache"

// Admin actions that touch Bunny go through the `bloom` edge function, which
// holds the Bunny API key; it verifies our service key before doing anything.
async function callBloom(body: Record<string, unknown>) {
  const res = await fetch(`${process.env.SUPABASE_URL}/functions/v1/bloom`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  })
  const data = await res.json().catch(() => ({}))
  return { ok: res.ok, data }
}

export async function deleteBloom(videoId: string): Promise<{ error: string | null }> {
  await requireAdmin()
  const { ok, data } = await callBloom({ action: "admin_delete", videoId })
  if (!ok) return { error: data?.error || "Delete failed" }
  revalidatePath("/admin/blooms")
  return { error: null }
}

export async function recheckBloomUpload(videoId: string): Promise<{ error: string | null; status?: string }> {
  await requireAdmin()
  const { ok, data } = await callBloom({ action: "admin_check", videoId })
  if (!ok) return { error: data?.error || "Check failed" }
  revalidatePath("/admin/blooms")
  return { error: null, status: data?.status }
}

// Hide = archive (reversible): disappears for everyone except the owner
export async function setBloomHidden(postId: string, hidden: boolean): Promise<{ error: string | null }> {
  await requireAdmin()
  const { error } = await supabase.from("posts").update({ archived_at: hidden ? new Date().toISOString() : null }).eq("id", postId)
  if (error) return { error: error.message }
  revalidatePath("/admin/blooms")
  return { error: null }
}

export async function getBunnyStats(): Promise<{ views: number; watchSeconds: number } | null> {
  await requireAdmin()
  const { ok, data } = await callBloom({ action: "admin_stats" })
  return ok ? data : null
}
