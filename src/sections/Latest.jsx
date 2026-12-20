import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { latest, compare, deliverables, waitingOn } from '../data/project'
import { fmt, statusLabel } from '../lib'
import { Reveal, Tilt } from '../components/ui'
import { BlurText, ShinyText } from '../components/bits'

function Compare() {
  const box = useRef(null)
  const [p, setP] = useState(55)
  const set = (e) => {
    const r = box.current.getBoundingClientRect()
    setP(Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100)))
  }
  return (
    <div className="cmp" ref={box} data-cursor="drag"
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); set(e) }}
      onPointerMove={(e) => { if (e.buttons) set(e) }}>
      <img src={compare.after.src} alt={compare.after.label} draggable="false" />
      <div className="cmp-before" style={{ clipPath: `inset(0 ${100 - p}% 0 0)` }}>
        <img src={compare.before.src} alt={compare.before.label} draggable="false" />
      </div>
      <div className="cmp-handle" style={{ left: p + '%' }}><span>⟷</span></div>
      <span className="cmp-tag l">{compare.before.label}</span>
      <span className="cmp-tag r">{compare.after.label}</span>
      <input type="range" min="0" max="100" value={p} onChange={(e) => setP(+e.target.value)} aria-label="Compare before and after" />
    </div>
  )
}

export default function Latest() {
  const done = latest.items.filter(i => i.status === 'done').length
  return (
    <section id="latest" className="section">
      <div className="wrap">
        <Reveal><span className="kicker"><ShinyText>{latest.label} · {fmt(latest.date)}</ShinyText></span></Reveal>
        <h2 className="h2"><BlurText text={latest.title} /></h2>
        <Reveal delay={.1}><p className="lede">{latest.summary}</p></Reveal>

        <div className="latest-grid">
          <Reveal className="glass checklist">
            <div className="cl-head"><b>This round</b><span>{done} of {latest.items.length} done</span></div>
            <ul>
              {latest.items.map((it, i) => (
                <motion.li key={i} className={it.status} initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * .06, duration: .6 }}>
                  <span className="ck">{it.status === 'done' ? '✓' : ''}</span>
                  <span className="t">{it.text}</span>
                  <span className={'pill ' + it.status}><i />{statusLabel[it.status]}</span>
                </motion.li>
              ))}
            </ul>
          </Reveal>
          <div className="latest-side">
            <Reveal className="glass mini">
              <b>Videos in this project</b>
              {deliverables.map(d => (
                <div key={d.title} className="drow"><div><span>{d.title}</span><small>{d.detail}</small></div><span className={'pill ' + d.status}><i />{statusLabel[d.status]}</span></div>
              ))}
            </Reveal>
            <Reveal className="glass mini" delay={.08}>
              <b>Helpful from your side</b>
              <ul className="wait">{waitingOn.map(w => <li key={w}>{w}</li>)}</ul>
            </Reveal>
          </div>
        </div>

        <Reveal className="cmp-wrap">
          <div className="cmp-head"><span className="kicker"><ShinyText>Before and after</ShinyText></span><span className="hint">Drag across the image</span></div>
          <Tilt max={2}><div className="glass cmp-card"><Compare /></div></Tilt>
        </Reveal>
      </div>
    </section>
  )
}
