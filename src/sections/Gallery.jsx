import { useEffect, useState } from 'react'
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion'
import { gallery, galleryTabs } from '../data/project'
import { fmt } from '../lib'
import { Reveal, Tilt } from '../components/ui'
import { BlurText, ShinyText } from '../components/bits'

export default function Gallery() {
  const [tab, setTab] = useState('All')
  const [open, setOpen] = useState(null)
  const list = tab === 'All' ? gallery : gallery.filter(g => g.tag === tab)

  useEffect(() => {
    if (open === null) return
    const k = (e) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen(i => (i + 1) % list.length)
      if (e.key === 'ArrowLeft') setOpen(i => (i - 1 + list.length) % list.length)
    }
    window.addEventListener('keydown', k)
    window.__lenis && window.__lenis.stop()
    return () => { window.removeEventListener('keydown', k); window.__lenis && window.__lenis.start() }
  }, [open, list.length])

  return (
    <section id="gallery" className="section">
      <div className="wrap">
        <Reveal><span className="kicker"><ShinyText>Preview renders</ShinyText></span></Reveal>
        <h2 className="h2"><BlurText text="Shots from" /> <em><BlurText text="the work so far." delay={.15} /></em></h2>
        <Reveal delay={.1}><p className="lede">Stills from each stage. Wide frames show the full 40 × 7 ft screen. Click any image to view it large.</p></Reveal>

        <LayoutGroup>
          <Reveal className="tabs glass">
            {galleryTabs.map(t => (
              <button key={t} className={t === tab ? 'on' : ''} onClick={() => { setTab(t); setOpen(null) }}>
                {t === tab && <motion.span layoutId="tabpill" className="tabpill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                <span className="tl-t">{t}</span>
              </button>
            ))}
          </Reveal>

          <motion.div layout className="ggrid">
            <AnimatePresence mode="popLayout">
              {list.map((g, i) => (
                <motion.figure layout key={g.src} className={'gitem' + (g.wide ? ' wide' : '')}
                  initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .94 }}
                  transition={{ duration: .5, ease: [.22, 1, .36, 1] }}>
                  <Tilt max={5} className="gtilt" data-cursor="view" onClick={() => setOpen(i)}>
                    <motion.img layoutId={'img-' + g.src} src={g.src} alt={g.title} loading="lazy" />
                    <figcaption><b>{g.title}</b><span>{g.tag} · {fmt(g.date)}</span></figcaption>
                  </Tilt>
                </motion.figure>
              ))}
            </AnimatePresence>
          </motion.div>
        </LayoutGroup>
      </div>

      <AnimatePresence>
        {open !== null && list[open] && (
          <motion.div className="lb" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <motion.img layoutId={'img-' + list[open].src} src={list[open].src} alt={list[open].title} onClick={(e) => e.stopPropagation()} />
            <motion.div className="lb-bar glass" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setOpen((open - 1 + list.length) % list.length)} aria-label="Previous">←</button>
              <div><b>{list[open].title}</b><span>{list[open].tag} · {fmt(list[open].date)} · {open + 1} / {list.length}</span></div>
              <button onClick={() => setOpen((open + 1) % list.length)} aria-label="Next">→</button>
              <button onClick={() => setOpen(null)} aria-label="Close">✕</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
