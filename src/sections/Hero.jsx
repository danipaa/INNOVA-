import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { project, gallery } from '../data/project'
import { overall, nextMilestone, daysUntil, fmt, fmtLong } from '../lib'
import { Counter, Magnetic } from '../components/ui'
import { Silk, BlurText, ShinyText, StarBorder } from '../components/bits'
import { go } from './Nav'

function Ring({ pct }) {
  const r = 92, c = 2 * Math.PI * r
  return (
    <div className="hring">
      <svg viewBox="0 0 220 220">
        <defs>
          <linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4e3bd" /><stop offset=".55" stopColor="#d6a35c" /><stop offset="1" stopColor="#c9d2e0" /></linearGradient>
        </defs>
        <circle cx="110" cy="110" r={r} className="trk" />
        <motion.circle cx="110" cy="110" r={r} className="val" strokeDasharray={c}
          initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - pct / 100) }}
          transition={{ duration: 2.2, delay: .6, ease: [.22, 1, .36, 1] }} />
      </svg>
      <div className="hring-mid">
        <b><Counter to={pct} suffix="%" duration={2.2} /></b>
        <span>overall progress</span>
      </div>
    </div>
  )
}

export default function Hero() {
  const o = overall(), nm = nextMilestone(), m = project.milestones
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const yTitle = useTransform(scrollYProgress, [0, 1], [0, 120])
  const fade = useTransform(scrollYProgress, [0, .8], [1, 0])
  const strip = gallery.filter(g => g.wide)
  return (
    <section id="top" className="hero" ref={ref}>
      <Silk />
      <div className="wrap">
        <motion.div style={{ y: yTitle, opacity: fade }}>
          <motion.span className="kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .4 }}>
            <ShinyText>{project.client} · {project.event} · {project.screen}</ShinyText>
          </motion.span>
          <h1 className="hero-t">
            <BlurText text={project.title + ','} delay={.3} />
            <br /><em><BlurText text="in progress." delay={.55} wordClass="gradtext" /></em>
          </h1>
          <motion.p className="lede" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .9, duration: .8 }}>
            {project.headline}
          </motion.p>
        </motion.div>

        <div className="hero-grid">
          <motion.div className="glass hcard ringcard" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .5, duration: 1, ease: [.22, 1, .36, 1] }}>
            <Ring pct={o.pct} />
            <div className="ringstats">
              <div><b><Counter to={o.done} /></b><span>Phases done</span></div>
              <div><b><Counter to={o.active} /></b><span>In progress</span></div>
              <div><b><Counter to={o.next} /></b><span>Still ahead</span></div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .65, duration: 1, ease: [.22, 1, .36, 1] }}>
          <StarBorder className="card" speed="7s"><div className="glass hcard next">
            <span className="kicker">Next milestone</span>
            <h3>{nm.label}</h3>
            <div className="bigdays"><b><Counter to={Math.max(0, daysUntil(nm.date))} /></b><span>days to go<br />{fmtLong(nm.date)}</span></div>
            <ul className="dates">
              <li><span>First animation draft</span><b>{fmt(m.firstDraft)}</b></li>
              <li><span>Final video delivery</span><b>{fmt(m.finalVideo)}</b></li>
              <li><span>AHR Expo opens</span><b>{fmt(m.expo)}</b></li>
            </ul>
            <div className="hero-cta">
              <Magnetic><a className="btn" href="#roadmap" onClick={(e) => go(e, '#roadmap')}>See the roadmap →</a></Magnetic>
              <Magnetic><a className="btn ghost" href="#gallery" onClick={(e) => go(e, '#gallery')}>Latest renders</a></Magnetic>
            </div>
          </div></StarBorder>
          </motion.div>
        </div>
      </div>

      <div className="marquee" aria-hidden="true">
        <div className="mq-track">
          {[...strip, ...strip].map((g, i) => <img key={i} src={g.src} alt="" loading="lazy" />)}
        </div>
      </div>
    </section>
  )
}
