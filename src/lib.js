import { phases, project } from './data/project'

export const fmt = (iso, opts = { month: 'short', day: 'numeric' }) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('en-US', opts)

export const fmtLong = (iso) => fmt(iso, { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })

export const daysUntil = (iso) => {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const t = new Date(iso + 'T00:00:00')
  return Math.round((t - today) / 864e5)
}

export function overall() {
  const total = phases.reduce((s, p) => s + p.weight, 0)
  const done = phases.reduce((s, p) =>
    s + (p.status === 'done' ? p.weight : p.status === 'active' ? p.weight * (p.progress || 0) / 100 : 0), 0)
  return {
    pct: Math.round(done / total * 100),
    done: phases.filter(p => p.status === 'done').length,
    active: phases.filter(p => p.status === 'active').length,
    next: phases.filter(p => p.status === 'next').length,
    total: phases.length,
  }
}

export const nextMilestone = () => {
  const m = project.milestones
  const list = [
    { key: 'firstDraft', label: 'First animation draft', date: m.firstDraft },
    { key: 'finalVideo', label: 'Final video delivery', date: m.finalVideo },
    { key: 'expo', label: 'AHR Expo opens', date: m.expo },
  ]
  return list.find(x => daysUntil(x.date) >= 0) || list[list.length - 1]
}

export const statusLabel = { done: 'Done', active: 'In progress', next: 'Up next' }
