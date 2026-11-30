// Admin: background music library for Peeks (and later Stories/posts).
import { supabase } from "@/lib/supabase"
import MusicUploadForm from "@/components/MusicUploadForm"
import MusicTrackRow from "@/components/MusicTrackRow"
import WaveformBackfill from "@/components/WaveformBackfill"

export const dynamic = "force-dynamic"

export default async function MusicAdmin() {
  const [{ data: tracks, error }, { data: usage }] = await Promise.all([
    supabase.from("music_tracks").select("*").order("mood").order("created_at", { ascending: false }),
    supabase.from("posts").select("music_track_id").not("music_track_id", "is", null).limit(10000),
  ])
  const uses: Record<string, number> = {}
  for (const u of usage ?? []) uses[u.music_track_id] = (uses[u.music_track_id] || 0) + 1
  const list = tracks ?? []

  return (
    <div className="max-w-5xl">
      <h2 className="text-2xl font-black text-white mb-1">Music</h2>
      <p className="text-gray-500 text-sm mb-6">
        Background songs people can add to their <span style={{ fontFamily: "Poppins, system-ui, sans-serif" }} className="lowercase font-bold">peeks</span>.
        {" "}{list.filter(t => t.active).length} live · {list.length} total
      </p>
      {error && <p className="text-red-400 text-sm mb-4">Run the music SQL first ({error.message}).</p>}

      <MusicUploadForm />

      <WaveformBackfill tracks={list.filter(t => !Array.isArray(t.waveform) || !t.waveform.length).map(t => ({ id: t.id, title: t.title, url: t.url }))} />

      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl overflow-hidden mt-6">
        {list.length === 0 && <p className="px-5 py-10 text-center text-gray-600">No songs yet. Add your first one above.</p>}
        {list.map(t => <MusicTrackRow key={t.id} t={t} uses={uses[t.id] || 0} />)}
      </div>
    </div>
  )
}
