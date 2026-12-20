const d = (s) => new Date(s + 'T12:00:00')
export const fmt = (s) => d(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
export const fmtLong = (s) => d(s).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
export const daysUntil = (s) => {
  const t = new Date(); t.setHours(12, 0, 0, 0)
  return Math.max(0, Math.round((d(s) - t) / 864e5))
}
export const overall = (phases) => {
  const tot = phases.reduce((a, p) => a + p.weight, 0) || 1
  const got = phases.reduce((a, p) => a + (p.status === 'done' ? p.weight : p.status === 'active' ? p.weight * (p.progress || 0) / 100 : 0), 0)
  return Math.round((got / tot) * 100)
}
export const isVideo = (src = '') => /\.(mp4|webm|mov)$/i.test(src)

export async function loadContent() {
  const r = await fetch('/content.json?v=' + Date.now(), { cache: 'no-store' })
  return r.json()
}
