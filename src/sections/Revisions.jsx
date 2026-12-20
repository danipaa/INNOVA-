import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { revisions } from '../data/project'
import { fmt, statusLabel } from '../lib'
import { Reveal } from '../components/ui'
import { BlurText, ShinyText } from '../components/bits'

export default function Revisions() {
  const [open, setOpen] = useState(0)
  return (
    <section id="revisions" className="section">
      <div className="wrap">
        <Reveal><span className="kicker"><ShinyText>Revision log</ShinyText></span></Reveal>
        <h2 className="h2"><BlurText text="Your feedback," /> <em><BlurText text="and what we did." delay={.15} /></em></h2>
        <Reveal delay={.1}><p className="lede">Every round of notes, newest first, and where each one stands.</p></Reveal>

        <div className="revs">
          {revisions.map((r, i) => (
            <Reveal key={r.round} delay={i * .05}>
              <div className={'glass rev' + (open === i ? ' open' : '')}>
                <button className="rev-h" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                  <span className="rev-n">{r.round}</span>
                  <span className="rev-d">{fmt(r.date)} · {r.items.length} notes</span>
                  <span className={'pill ' + r.status}><i />{statusLabel[r.status]}</span>
                  <motion.span className="rev-x" animate={{ rotate: open === i ? 45 : 0 }}>+</motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {open === i && (
                    <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: .5, ease: [.22, 1, .36, 1] }}>
                      {r.items.map(t => <li key={t}><span className={'ck ' + r.status}>{r.status === 'done' ? '✓' : '•'}</span>{t}</li>)}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
