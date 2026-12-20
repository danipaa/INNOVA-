import { motion, useScroll, useSpring } from 'framer-motion'
import { useRef } from 'react'
import { phases } from '../data/project'
import { fmt, statusLabel, overall } from '../lib'
import { Reveal } from '../components/ui'
import { BlurText, ShinyText } from '../components/bits'

export default function Roadmap() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  const h = useSpring(scrollYProgress, { stiffness: 90, damping: 25 })
  const total = phases.reduce((s, p) => s + p.weight, 0)
  const o = overall()
  return (
    <section id="roadmap" className="section">
      <div className="wrap">
        <Reveal><span className="kicker"><ShinyText>Roadmap</ShinyText></span></Reveal>
        <h2 className="h2"><BlurText text="Where we are," /> <em><BlurText text="at a glance." delay={.2} /></em></h2>
        <Reveal delay={.1}><p className="lede">Every phase from kickoff to the final file. Done, in progress and still ahead, with the date for each.</p></Reveal>

        <Reveal delay={.15} className="glass segbar-card">
          <div className="segbar">
            {phases.map((p, i) => (
              <motion.div key={p.id} className={'seg ' + p.status} style={{ flexGrow: p.weight }}
                initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }}
                transition={{ delay: .2 + i * .07, duration: .8, ease: [.22, 1, .36, 1] }}
                title={p.title}>
                {p.status === 'active' && <i style={{ width: (p.progress || 0) + '%' }} />}
              </motion.div>
            ))}
          </div>
          <div className="seglegend">
            <span className="pill done"><i />Done</span>
            <span className="pill active"><i />In progress</span>
            <span className="pill next"><i />Still ahead</span>
            <span className="segpct"><b>{o.pct}%</b> of the Wall video complete</span>
          </div>
        </Reveal>

        <div className="tl" ref={ref}>
          <div className="tl-line"><motion.i style={{ scaleY: h }} /></div>
          {phases.map((p, i) => (
            <Reveal key={p.id} delay={i * .03} className={'tl-item ' + p.status}>
              <div className="tl-dot" />
              <div className="glass tl-card">
                <div className="tl-top">
                  <span className="tl-n">{String(i + 1).padStart(2, '0')}</span>
                  <span className={'pill ' + p.status}><i />{statusLabel[p.status]}</span>
                  <span className="tl-date">{p.status === 'done' ? 'Done ' : 'Target '}{fmt(p.date)}</span>
                </div>
                <h3>{p.title}</h3>
                <p>{p.note}</p>
                {p.status === 'active' && (
                  <div className="tl-prog"><motion.i initial={{ width: 0 }} whileInView={{ width: p.progress + '%' }} viewport={{ once: true }} transition={{ duration: 1.4, ease: [.22, 1, .36, 1] }} /><span>{p.progress}%</span></div>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
