"use server"

import { requireAdmin } from "@/lib/auth"
import { supabase } from "@/lib/supabase"
import { revalidatePath } from "next/cache"

export async function setMaintenanceMode(enabled: boolean, message: string): Promise<{ error: string | null }> {
  await requireAdmin()
  const { error: e1 } = await supabase
    .from("app_settings")
    .upsert([{ key: "maintenance_mode", value: enabled ? "true" : "false" }], { onConflict: "key" })
  if (e1) return { error: e1.message }

  const { error: e2 } = await supabase
    .from("app_settings")
    .upsert([{ key: "maintenance_message", value: message.trim() }], { onConflict: "key" })
  if (e2) return { error: e2.message }

  revalidatePath("/admin/settings")
  return { error: null }
}

// Who can still use Haven during a lockdown / read-only (usernames)
export async function setMaintenanceExempt(list: string): Promise<{ error: string | null }> {
  await requireAdmin()
  const clean = list.split(/[\s,]+/).map(t => t.trim().replace(/^@/, "").toLowerCase()).filter(Boolean).join(", ")
  const { error } = await supabase.from("app_settings").upsert([{ key: "maintenance_exempt", value: clean }], { onConflict: "key" })
  if (error) return { error: error.message }
  revalidatePath("/admin/settings")
  return { error: null }
}

// Emergency read-only: nobody (except the exempt list) can post, comment or message
export async function setEmergencyReadOnly(enabled: boolean): Promise<{ error: string | null }> {
  await requireAdmin()
  const { error } = await supabase.from("app_settings").upsert([{ key: "emergency_read_only", value: enabled ? "true" : "false" }], { onConflict: "key" })
  if (error) return { error: error.message }
  revalidatePath("/admin/settings")
  return { error: null }
}

export async function setBloomsSettings(enabled: boolean, testers: string): Promise<{ error: string | null }> {
  await requireAdmin()
  const clean = testers.split(/[\s,]+/).map(t => t.trim().replace(/^@/, "").toLowerCase()).filter(Boolean).join(", ")
  const { error } = await supabase.from("app_settings").upsert([
    { key: "blooms_enabled", value: enabled ? "true" : "false" },
    { key: "blooms_testers", value: clean },
  ], { onConflict: "key" })
  if (error) return { error: error.message }
  revalidatePath("/admin/settings")
  return { error: null }
}

export async function setUpdatePrompt(enabled: boolean, version: string, message: string): Promise<{ error: string | null }> {
  await requireAdmin()
  const { error } = await supabase.from("app_settings").upsert([
    { key: "update_prompt_enabled", value: enabled ? "true" : "false" },
    { key: "update_prompt_version", value: version.trim() },
    { key: "update_prompt_message", value: message.trim() },
  ], { onConflict: "key" })
  if (error) return { error: error.message }
  revalidatePath("/admin/settings")
  return { error: null }
}
