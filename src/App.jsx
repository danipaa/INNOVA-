import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useInView } from 'framer-motion'
import Lenis from 'lenis'
import Cursor from './Cursor.jsx'
import { fmt, fmtLong, daysUntil, overall, loadContent } from './lib.js'

const ease = [0.22, 1, 0.36, 1]
const rise = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.9, ease },
}

function useLenis() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const l = new Lenis({ lerp: 0.11, smoothWheel: true })
    window.__lenis = l
    let id
    const raf = (t) => { l.raf(t); id = requestAnimationFrame(raf) }
    id = requestAnimationFrame(raf)
    return () => { cancelAnimationFrame(id); l.destroy() }
  }, [])
}
const go = (id) => {
  const el = document.getElementById(id)
  if (!el) return
  window.__lenis ? window.__lenis.scrollTo(el, { offset: -70 }) : el.scrollIntoView({ behavior: 'smooth' })
}

function Mask({ children, delay = 0 }) {
  return (
    <span className="reveal-mask">
      <motion.span initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ duration: 1.1, ease, delay }}>
        {children}
      </motion.span>
    </span>
  )
}

function Counter({ to, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!inView) return
    let raf, t0
    const step = (t) => {
      t0 ??= t
      const k = Math.min(1, (t - t0) / 1400)
      setN(Math.round(to * (1 - Math.pow(1 - k, 4))))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [inView, to])
  return <b ref={ref}>{n}{suffix}</b>
}

/* ---------- nav ---------- */
function Nav({ pct }) {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const f = () => setSolid(scrollY > 40)
    f(); addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])
  return (
    <header className={'nav' + (solid ? ' solid' : '')}>
      <div className="wrap nav-in">
        <a className="brand" href="#top" onClick={(e) => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); window.__lenis?.scrollTo(0) }}>
          <i /> Innova · Wall Video
        </a>
        <nav className="nav-links">
          {[['latest', 'Latest'], ['progress', 'Progress'], ['renders', 'Renders'], ['videos', 'Videos'], ['models', 'Models']].map(([id, l]) => (
            <a key={id} href={'#' + id} onClick={(e) => { e.preventDefault(); go(id) }}>{l}</a>
          ))}
        </nav>
        <span className="nav-pct">{pct}% done</span>
      </div>
    </header>
  )
}

/* ---------- hero ---------- */
function Hero({ c, pct }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])
  const img = c.latest.media.find((m) => m.type === 'image' && m.w / m.h > 2.5) || c.gallery[0]
  const m = c.project.milestones
  return (
    <section className="hero wrap" id="top">
      <motion.div className="label" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.2 }}>
        <span className="dot" /> {c.project.event} · Updated {fmt(c.project.lastUpdated)}
      </motion.div>
      <div className="hero-top">
        <h1>
          <Mask>Wall Video</Mask>
          <Mask delay={0.08}><em>in progress</em></Mask>
        </h1>
        <motion.div className="hero-stats" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.35 }}>
          <div className="hstat"><Counter to={pct} suffix="%" /><span>complete</span></div>
          <div className="hstat"><Counter to={daysUntil(m.finalVideo)} /><span>days to final video</span></div>
        </motion.div>
      </div>
      <div className="hero-bar"><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: pct / 100 }} transition={{ duration: 1.6, ease, delay: 0.4 }} /></div>
      {img && (
        <motion.div ref={ref} className="hero-img" data-cursor="media" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, ease, delay: 0.5 }}>
          <motion.img style={{ y }} src={img.src} alt={img.caption || img.title || ''} fetchpriority="high" />
        </motion.div>
      )}
    </section>
  )
}

/* ---------- latest ---------- */
function Latest({ c, open }) {
  const items = c.latest.media
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const cur = items[i] || items[0]
  const next = () => setI((v) => (v + 1) % items.length)
  const prev = () => setI((v) => (v - 1 + items.length) % items.length)
  useEffect(() => {
    if (!cur || cur.type === 'video' || paused) return
    const t = setTimeout(next, 5000)
    return () => clearTimeout(t)
  }, [i, paused, cur])
  if (!items.length) return null
  const bg = cur.type === 'video' ? cur.poster : cur.src
  return (
    <section className="sec wrap" id="latest">
      <motion.div className="head" {...rise}>
        <div>
          <div className="label"><b>Latest update</b> · {fmt(c.latest.date)}</div>
          <h2 className="h2" style={{ marginTop: 14 }}>{c.latest.title}</h2>
        </div>
        {c.latest.text && <p style={{ maxWidth: 380, margin: 0, color: 'var(--ink2)' }}>{c.latest.text}</p>}
      </motion.div>
      <motion.div className="lt" {...rise}>
        <div className="stage" data-cursor="media" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={cur.src} style={{ position: 'absolute', inset: 0 }} initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease }}>
              {bg && <div className="bg" style={{ backgroundImage: `url(${bg})` }} />}
              {cur.type === 'video'
                ? <video src={cur.src} poster={cur.poster} autoPlay muted playsInline onEnded={next} />
                : <img src={cur.src} alt={cur.caption} onClick={() => open(items.filter((m) => m.type !== 'video').map((m) => ({ src: m.src, title: m.caption })), items.filter((m) => m.type !== 'video').indexOf(cur))} />}
            </motion.div>
          </AnimatePresence>
          <div className="stage-nav">
            <button aria-label="Previous" onClick={prev}>←</button>
            <button aria-label="Next" onClick={next}>→</button>
          </div>
          <div className="stage-cap"><span>{cur.caption}</span><span>{i + 1} / {items.length}</span></div>
        </div>
        <div className="thumbs">
          {items.map((m, k) => (
            <button key={m.src} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={m.caption}>
              <img src={m.type === 'video' ? m.poster : m.src} alt="" loading="lazy" decoding="async" />
              {m.type === 'video' && <span className="play">▶</span>}
            </button>
          ))}
        </div>
      </motion.div>
    </section>
  )
}

/* ---------- progress ---------- */
function Progress({ c, pct }) {
  const ph = [...c.phases].sort((a, b) => a.date.localeCompare(b.date))
  const lab = { done: 'Done', active: 'In progress', next: 'Up next' }
  return (
    <section className="sec wrap" id="progress">
      <motion.div className="head" {...rise}>
        <h2 className="h2">Progress</h2>
        <div className="label"><b>{pct}%</b> of the full project</div>
      </motion.div>
      <motion.div className="segs" {...rise}>
        {ph.map((p) => (
          <i key={p.id} className={p.status} style={{ flex: p.weight }} title={p.title}>
            {p.status === 'active' && <motion.b initial={{ width: 0 }} whileInView={{ width: (p.progress || 0) + '%' }} viewport={{ once: true }} transition={{ duration: 1.2, ease }} />}
          </i>
        ))}
      </motion.div>
      <div className="rows">
        {ph.map((p, k) => (
          <motion.div key={p.id} className={'row ' + p.status} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-30px' }} transition={{ duration: 0.7, ease, delay: k * 0.04 }}>
            <span className="n">{String(k + 1).padStart(2, '0')}</span>
            <div>
              <h3>{p.title}</h3>
              {p.status === 'active' && <div className="pbar"><i style={{ width: (p.progress || 0) + '%' }} /></div>}
            </div>
            <span className={'st ' + p.status}><span className="dot" />{lab[p.status]}</span>
            <span className="d">{fmt(p.date)}</span>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

/* ---------- renders ---------- */
function Renders({ c, open }) {
  const tags = useMemo(() => ['All', ...new Set(c.gallery.map((g) => g.tag))], [c.gallery])
  const [tag, setTag] = useState('All')
  const list = c.gallery.filter((g) => tag === 'All' || g.tag === tag)
  const wides = list.filter((g) => g.w / g.h > 2.5)
  const rest = list.filter((g) => g.w / g.h <= 2.5)
  const all = [...wides, ...rest]
  const tile = (g) => (
    <motion.button
      layout key={g.src} className="tile" data-cursor="media"
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease }}
      onClick={() => open(all, all.indexOf(g))}
    >
      <img src={g.src} alt={g.title} width={g.w} height={g.h} loading="lazy" decoding="async" />
      <figcaption>{g.title}</figcaption>
    </motion.button>
  )
  return (
    <section className="sec wrap" id="renders">
      <motion.div className="head" {...rise}>
        <h2 className="h2">Renders</h2>
        <div className="chips">
          {tags.map((t) => <button key={t} className={t === tag ? 'on' : ''} onClick={() => setTag(t)}>{t}</button>)}
        </div>
      </motion.div>
      {wides.length > 0 && <div className="wides"><AnimatePresence mode="popLayout">{wides.map(tile)}</AnimatePresence></div>}
      <div className="masonry"><AnimatePresence mode="popLayout">{rest.map(tile)}</AnimatePresence></div>
    </section>
  )
}

/* ---------- videos ---------- */
function VCard({ v, open }) {
  const ref = useRef(null)
  return (
    <motion.button className="vcard" {...rise} data-cursor="media"
      onMouseEnter={() => ref.current?.play().catch(() => {})}
      onMouseLeave={() => { if (ref.current) { ref.current.pause(); ref.current.currentTime = 0 } }}
      onClick={() => open([{ src: v.src, title: v.title, video: true }], 0)}
    >
      <div className="vbox">
        <video ref={ref} src={v.src} poster={v.poster} muted loop playsInline preload="none" />
        <span className="pl">▶</span>
      </div>
      <div className="vmeta">{v.title}<span>{fmt(v.date)}</span></div>
    </motion.button>
  )
}
function Videos({ c, open }) {
  if (!c.videos.length) return null
  return (
    <section className="sec wrap" id="videos">
      <motion.div className="head" {...rise}><h2 className="h2">Videos</h2></motion.div>
      <div className="vids">{c.videos.map((v) => <VCard key={v.src} v={v} open={open} />)}</div>
    </section>
  )
}

/* ---------- models ---------- */
function Models({ c }) {
  const ref = useRef(null)
  const near = useInView(ref, { once: true, margin: '400px' })
  const [ready, setReady] = useState(false)
  const [i, setI] = useState(0)
  useEffect(() => { if (near) import('@google/model-viewer').then(() => setReady(true)) }, [near])
  if (!c.models?.length) return null
  const m = c.models[i]
  return (
    <section className="sec wrap" id="models" ref={ref}>
      <motion.div className="head" {...rise}>
        <h2 className="h2">3D products</h2>
        <div className="label">Drag to spin</div>
      </motion.div>
      <motion.div className="mwrap" {...rise}>
        <div className="mstage" data-cursor="media">
          {ready && (
            <model-viewer key={m.src} src={m.src} camera-controls auto-rotate auto-rotate-delay="0" rotation-per-second="18deg"
              shadow-intensity="1" exposure="1.05" environment-image="neutral" interaction-prompt="none"
              style={{ width: '100%', height: '100%', background: 'transparent' }} />
          )}
        </div>
        <div className="mlist">
          {c.models.map((x, k) => (
            <button key={x.src} className={k === i ? 'on' : ''} onClick={() => setI(k)}>{x.title}<span>{String(k + 1).padStart(2, '0')}</span></button>
          ))}
        </div>
      </motion.div>
    </section>
  )
}

/* ---------- lightbox ---------- */
function Lightbox({ box, setBox }) {
  useEffect(() => {
    if (!box) return
    window.__lenis?.stop()
    const k = (e) => {
      if (e.key === 'Escape') setBox(null)
      if (e.key === 'ArrowRight') setBox((b) => ({ ...b, i: (b.i + 1) % b.list.length }))
      if (e.key === 'ArrowLeft') setBox((b) => ({ ...b, i: (b.i - 1 + b.list.length) % b.list.length }))
    }
    addEventListener('keydown', k)
    return () => { removeEventListener('keydown', k); window.__lenis?.start() }
  }, [!!box])
  return (
    <AnimatePresence>
      {box && (
        <motion.div className="lb" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} onClick={() => setBox(null)}>
          <AnimatePresence mode="wait">
            <motion.div key={box.i} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease }} onClick={(e) => e.stopPropagation()}>
              {box.list[box.i].video
                ? <video src={box.list[box.i].src} controls autoPlay playsInline />
                : <img src={box.list[box.i].src} alt={box.list[box.i].title} />}
            </motion.div>
          </AnimatePresence>
          <div className="lb-cap">{box.list[box.i].title}{box.list.length > 1 && ` · ${box.i + 1} / ${box.list.length}`}</div>
          {box.list.length > 1 && <>
            <button className="lb-btn p" aria-label="Previous" onClick={(e) => { e.stopPropagation(); setBox((b) => ({ ...b, i: (b.i - 1 + b.list.length) % b.list.length })) }}>←</button>
            <button className="lb-btn n" aria-label="Next" onClick={(e) => { e.stopPropagation(); setBox((b) => ({ ...b, i: (b.i + 1) % b.list.length })) }}>→</button>
          </>}
          <button className="lb-x" aria-label="Close" onClick={() => setBox(null)}>✕</button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ---------- footer ---------- */
function Footer({ c }) {
  const m = c.project.milestones
  return (
    <footer className="foot wrap">
      <motion.div className="foot-big" {...rise}>
        <div><span className="label">First animation draft</span><b>{fmt(m.firstDraft)}</b></div>
        <div><span className="label">Final video</span><b>{fmt(m.finalVideo)}</b></div>
        <div><span className="label">{c.project.event}</span><b>{fmt(m.expo)}</b></div>
      </motion.div>
      <div className="foot-row">
        <span>{c.project.client} · {c.project.screen}</span>
        <span>Made by {c.project.artist} · Updated {fmtLong(c.project.lastUpdated)}</span>
      </div>
    </footer>
  )
}

export default function App() {
  const [c, setC] = useState(null)
  const [box, setBox] = useState(null)
  useLenis()
  useEffect(() => { loadContent().then(setC) }, [])
  const open = (list, i) => setBox({ list, i: Math.max(0, i) })
  if (!c) return <Cursor />
  const pct = overall(c.phases)
  return (
    <>
      <Cursor />
      <Nav pct={pct} />
      <main>
        <Hero c={c} pct={pct} />
        <Latest c={c} open={open} />
        <Progress c={c} pct={pct} />
        <Renders c={c} open={open} />
        <Videos c={c} open={open} />
        <Models c={c} />
      </main>
      <Footer c={c} />
      <Lightbox box={box} setBox={setBox} />
    </>
  )
}
