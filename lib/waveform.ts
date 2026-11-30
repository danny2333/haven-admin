// Song waveform for the app's "which part plays" picker: 120 loudness
// values (0..1), made in the browser from the audio file.
export async function waveformFromBuffer(buf: ArrayBuffer, points = 120): Promise<number[]> {
  const Ctx = window.AudioContext || (window as any).webkitAudioContext
  const ctx: AudioContext = new Ctx()
  try {
    const audio = await ctx.decodeAudioData(buf.slice(0))
    const chans = Array.from({ length: Math.min(2, audio.numberOfChannels) }, (_, c) => audio.getChannelData(c))
    const len = chans[0].length
    const per = Math.max(1, Math.floor(len / points))
    const out: number[] = []
    for (let p = 0; p < points; p++) {
      let sum = 0, n = 0
      const end = Math.min(len, (p + 1) * per)
      for (let i = p * per; i < end; i += 16) { // every 16th sample is plenty
        let v = 0
        for (const ch of chans) v += ch[i]
        v /= chans.length
        sum += v * v
        n++
      }
      out.push(n ? Math.sqrt(sum / n) : 0)
    }
    const max = Math.max(...out, 1e-6)
    return out.map(v => Math.round((v / max) * 100) / 100)
  } finally {
    ctx.close().catch(() => {})
  }
}

export async function waveformFromUrl(url: string): Promise<number[]> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Couldn't download (${res.status})`)
  return waveformFromBuffer(await res.arrayBuffer())
}
