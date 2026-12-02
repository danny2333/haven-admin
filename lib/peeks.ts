// Bunny Stream (Peeks / video posts) -- same library + CDN the app uses
// (Haven constants/blooms.js).
export const PEEK_LIBRARY_ID = "824912"
export const PEEK_CDN = "https://vz-1b0a8239-fb9.b-cdn.net"
export const peekThumbUrl = (videoId: string) => `${PEEK_CDN}/${videoId}/thumbnail.jpg`
export const peekEmbedUrl = (videoId: string, autoplay = true) =>
  `https://iframe.mediadelivery.net/embed/${PEEK_LIBRARY_ID}/${videoId}?autoplay=${autoplay}&preload=true&responsive=true`
export const fmtSeconds = (s: number | null | undefined) =>
  s ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}` : null
