const d = (s) => new Date(s + 'T12:00:00')
export const fmt = (s) => (s ? d(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '')
export const daysUntil = (s) => {
  const t = new Date(); t.setHours(12, 0, 0, 0)
  return Math.max(0, Math.round((d(s) - t) / 864e5))
}
// done and "waiting for approval" count in full, "in progress" counts by its slider
export const overall = (phases) => {
  const tot = phases.reduce((a, p) => a + p.weight, 0) || 1
  const got = phases.reduce((a, p) => a + (p.status === 'done' || p.status === 'review' ? p.weight : p.status === 'active' ? p.weight * (p.progress || 0) / 100 : 0), 0)
  return Math.round((got / tot) * 100)
}
export const isVideo = (src = '') => /\.(mp4|webm|mov)$/i.test(src)
export const pad = (n) => String(n).padStart(2, '0')

export async function loadContent() {
  const r = await fetch('/content.json?v=' + Date.now(), { cache: 'no-store' })
  return r.json()
}
