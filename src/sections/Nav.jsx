import { motion, useScroll, useMotionValueEvent } from 'framer-motion'
import { useState } from 'react'
import { project } from '../data/project'
import { fmt } from '../lib'

const links = [['#new', 'New'], ['#roadmap', 'Roadmap'], ['#latest', 'Latest'], ['#gallery', 'Renders'], ['#videos', 'Videos'], ['#models', '3D'], ['#revisions', 'Revisions']]

export const go = (e, href) => {
  e.preventDefault()
  const el = document.querySelector(href)
  if (!el) return
  if (window.__lenis) window.__lenis.scrollTo(el, { offset: -80 })
  else el.scrollIntoView({ behavior: 'smooth' })
}

export default function Nav() {
  const { scrollY } = useScroll()
  const [compact, setCompact] = useState(false)
  useMotionValueEvent(scrollY, 'change', (v) => setCompact(v > 60))
  return (
    <motion.header className={'nav' + (compact ? ' compact' : '')} initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
      transition={{ duration: .9, ease: [.22, 1, .36, 1], delay: .2 }}>
      <div className="nav-in glass">
        <a href="#top" className="brand" onClick={(e) => go(e, '#top')}>
          <span className="ring" />
          <span className="brand-t"><b>{project.artist}</b><small>for {project.client}</small></span>
        </a>
        <nav className="links">
          {links.map(([h, t]) => <a key={h} href={h} onClick={(e) => go(e, h)}>{t}</a>)}
        </nav>
        <span className="pill active nav-pill"><i />Updated {fmt(project.lastUpdated)}</span>
      </div>
    </motion.header>
  )
}
