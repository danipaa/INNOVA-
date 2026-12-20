import { project } from '../data/project'
import { fmt, overall } from '../lib'
import { Magnetic, Reveal } from '../components/ui'
import { go } from './Nav'

export default function Footer() {
  const o = overall()
  return (
    <footer className="foot">
      <div className="wrap">
        <Reveal className="glass foot-card">
          <div>
            <span className="kicker">Summary</span>
            <h2 className="foot-t">{o.pct}% done. <em>First draft {fmt(project.milestones.firstDraft)}, final video {fmt(project.milestones.finalVideo)}.</em></h2>
          </div>
          <Magnetic><a className="btn" href="#top" onClick={(e) => go(e, '#top')}>Back to top ↑</a></Magnetic>
        </Reveal>
        <div className="foot-row">
          <span className="brand"><span className="ring" /><b>{project.artist}</b></span>
          <span>{project.client} · {project.event} · {project.venue}</span>
          <span>Last updated {fmt(project.lastUpdated, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
        </div>
      </div>
    </footer>
  )
}
