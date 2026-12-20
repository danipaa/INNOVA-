import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { highlight } from '../data/project'
import { fmt } from '../lib'
import { BlurText, ShinyText, StarBorder } from '../components/bits'

/* Keeps only media files that actually exist, so a missing render never shows as broken */
function useAvailable(list) {
  const [ok, setOk] = useState(null)
  useEffect(() => {
    let live = true
    Promise.all(list.map(m => fetch(m.src, { method: 'HEAD' })
      .then(r => r.ok && !(r.headers.get('content-type') || '').includes('text/html'))
      .catch(() => false)))
      .then(res => { if (live) setOk(list.filter((_, i) => res[i])) })
    return () => { live = false }
  }, [])
  return ok
}

export default function Spotlight() {
  const media = useAvailable(highlight.media)
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const vid = useRef(null)
  const cur = media && media[i]

  useEffect(() => {
    if (!media || media.length < 2 || paused || (cur && cur.type === 'video')) return
    const t = setTimeout(() => setI(n => (n + 1) % media.length), 5200)
    return () => clearTimeout(t)
  }, [i, media, paused])

  return (
    <section className="spot" id="new">
      <div className="wrap">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .35, duration: 1, ease: [.22, 1, .36, 1] }}>
          <StarBorder className="card" speed="8s">
            <div className="glass spot-card">
              <div className="spot-text">
                <span className="kicker"><ShinyText>{highlight.label} · {fmt(highlight.date)}</ShinyText></span>
                <h2 className="spot-t"><BlurText text={highlight.title} delay={.5} /></h2>
                <p className="spot-sum">{highlight.summary}</p>
                <ul className="spot-pts">
                  {highlight.points.map((p, k) => (
                    <motion.li key={p} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .9 + k * .1 }}>
                      <span className="ck done">✓</span>{p}
                    </motion.li>
                  ))}
                </ul>
              </div>

              <div className="spot-media" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
                <div className="spot-stage" data-cursor={cur && cur.type === 'video' ? 'play' : undefined}>
                  {cur && <div className="spot-bg" style={{ backgroundImage: `url(${cur.poster || cur.src})` }} />}
                  <AnimatePresence mode="wait">
                    {media === null ? (
                      <motion.div key="load" className="spot-empty" exit={{ opacity: 0 }}><span className="ring" /></motion.div>
                    ) : !cur ? (
                      <motion.div key="soon" className="spot-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <span className="ring big" /><b>New renders landing here</b><small>Drone shot, tower and skyline</small>
                      </motion.div>
                    ) : cur.type === 'video' ? (
                      <motion.video key={cur.src} ref={vid} src={cur.src} poster={cur.poster} autoPlay muted playsInline controls
                        onEnded={() => setI(n => (n + 1) % media.length)}
                        initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: .8 }} />
                    ) : (
                      <motion.img key={cur.src} src={cur.src} alt={cur.caption} className={cur.wide ? 'wide' : ''}
                        initial={{ opacity: 0, scale: 1.06, filter: 'blur(10px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, filter: 'blur(10px)' }} transition={{ duration: 1, ease: [.22, 1, .36, 1] }} />
                    )}
                  </AnimatePresence>
                  {cur && <span className="spot-cap">{cur.caption}</span>}
                  {cur && <span className="spot-count">{i + 1} / {media.length}</span>}
                </div>
                {media && media.length > 1 && (
                  <div className="spot-thumbs">
                    {media.map((m, k) => (
                      <button key={m.src} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={m.caption}>
                        {m.type === 'video'
                          ? <span className="vt" style={{ backgroundImage: m.poster ? `url(${m.poster})` : undefined }}>▶</span>
                          : <img src={m.src} alt="" />}
                        {k === i && !paused && m.type !== 'video' && <motion.i key={i} className="spot-tm" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 5.2, ease: 'linear' }} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </StarBorder>
        </motion.div>
      </div>
    </section>
  )
}
