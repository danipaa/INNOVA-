import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import { models } from '../data/project'
import { Reveal } from '../components/ui'
import { BlurText, ShinyText } from '../components/bits'

export default function Models() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '200px' })
  const [ready, setReady] = useState(false)
  const [i, setI] = useState(0)
  useEffect(() => { if (inView) import('@google/model-viewer').then(() => setReady(true)) }, [inView])
  const m = models[i]
  return (
    <section id="models" className="section" ref={ref}>
      <div className="wrap">
        <Reveal><span className="kicker"><ShinyText>3D models</ShinyText></span></Reveal>
        <h2 className="h2"><BlurText text="The products," /> <em><BlurText text="in 3D." delay={.15} /></em></h2>
        <Reveal delay={.1}><p className="lede">The same models that fly out of the wall in the video. Drag to spin, scroll or pinch to zoom.</p></Reveal>

        <div className="mgrid">
          <Reveal className="glass mstage">
            <AnimatePresence mode="wait">
              <motion.div key={m.src} className="mview" initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.03 }} transition={{ duration: .5 }} data-cursor="spin">
                {ready ? (
                  <model-viewer src={m.src} alt={m.title} camera-controls="" auto-rotate="" auto-rotate-delay="0" rotation-per-second="18deg"
                    shadow-intensity="1" shadow-softness=".8" exposure="1.05" environment-image="neutral" interaction-prompt="none"
                    camera-orbit="35deg 72deg auto" style={{ width: '100%', height: '100%', background: 'transparent' }} />
                ) : <div className="mload">Loading 3D…</div>}
              </motion.div>
            </AnimatePresence>
            <div className="mcap"><b>{m.title}</b><span>{m.note}</span></div>
          </Reveal>
          <div className="mlist">
            {models.map((x, k) => (
              <Reveal key={x.src} delay={k * .06}>
                <button className={'glass mbtn' + (k === i ? ' on' : '')} onClick={() => setI(k)}>
                  <span className="mn">{String(k + 1).padStart(2, '0')}</span>
                  <span><b>{x.title}</b><small>{x.note}</small></span>
                  {k === i && <motion.span layoutId="mdot" className="mdot" />}
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
