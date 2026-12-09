"use server"

import { requireAdmin } from "@/lib/auth"
import { supabase } from "@/lib/supabase"
import { revalidatePath } from "next/cache"

const MOODS = ["soft", "lofi", "upbeat", "cozy", "cinematic", "funny", "romantic", "hype"]

// Songs upload straight from the browser to storage with a one-time link
// (Vercel caps request bodies at ~4.5 MB, songs are often bigger).
export async function prepareTrackUpload(title: string, mood: string, ext: string): Promise<{ error: string | null; path?: string; signedUrl?: string }> {
  await requireAdmin()
  if (!title.trim()) return { error: "Add a title" }
  if (!MOODS.includes(mood)) return { error: "Pick a mood" }
  const safeExt = (ext || "mp3").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "mp3"
  const path = `${mood}/${Date.now()}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}.${safeExt}`
  const { data, error } = await supabase.storage.from("music").createSignedUploadUrl(path)
  if (error || !data) return { error: error?.message || "Couldn't start upload" }
  return { error: null, path, signedUrl: data.signedUrl }
}

export async function saveTrack(input: {
  path: string; title: string; artist?: string; mood: string; license: string; credit?: string; sourceUrl?: string; duration?: number | null
  waveform?: number[] | null
}): Promise<{ error: string | null }> {
  await requireAdmin()
  const { path, title, mood, license } = input
  if (!MOODS.includes(mood)) return { error: "Pick a mood" }
  if (license !== "CC0" && !input.credit?.trim()) return { error: "This license needs a credit line" }
  const { data: pub } = supabase.storage.from("music").getPublicUrl(path)
  const row: Record<string, unknown> = {
    title: title.trim(),
    artist: input.artist?.trim() || null,
    mood,
    license,
    credit: input.credit?.trim() || null,
    source_url: input.sourceUrl?.trim() || null,
    duration: input.duration || null,
    url: pub.publicUrl,
  }
  if (input.waveform?.length) row.waveform = input.waveform
  let { error } = await supabase.from("music_tracks").insert(row)
  // Waveform column not added yet: save the song without it
  if (error && row.waveform && /waveform/.test(error.message)) {
    delete row.waveform
    ;({ error } = await supabase.from("music_tracks").insert(row))
  }
  if (error) {
    await supabase.storage.from("music").remove([path])
    return { error: error.message }
  }
  revalidatePath("/admin/music")
  return { error: null }
}

export async function setTrackWaveform(id: string, waveform: number[]): Promise<{ error: string | null }> {
  await requireAdmin()
  if (!Array.isArray(waveform) || waveform.length < 10 || waveform.length > 400) return { error: "Bad waveform" }
  const clean = waveform.map(v => Math.max(0, Math.min(1, Number(v) || 0)))
  const { error } = await supabase.from("music_tracks").update({ waveform: clean }).eq("id", id)
  if (error) return { error: /waveform/.test(error.message) ? "Run scratch/music-waveform.sql first" : error.message }
  return { error: null }
}

export async function setTrackActive(id: string, active: boolean): Promise<{ error: string | null }> {
  await requireAdmin()
  const { error } = await supabase.from("music_tracks").update({ active }).eq("id", id)
  if (error) return { error: error.message }
  revalidatePath("/admin/music")
  return { error: null }
}

export async function deleteTrack(id: string, url: string): Promise<{ error: string | null }> {
  await requireAdmin()
  const marker = "/object/public/music/"
  const i = url.indexOf(marker)
  if (i >= 0) await supabase.storage.from("music").remove([url.slice(i + marker.length)])
  const { error } = await supabase.from("music_tracks").delete().eq("id", id)
  if (error) return { error: error.message }
  revalidatePath("/admin/music")
  return { error: null }
}
