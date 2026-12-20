import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion'
import Lenis from 'lenis'
import Cursor from './Cursor.jsx'
import { fmt, fmtLong, daysUntil, overall, loadContent } from './lib.js'

const ease = [0.22, 1, 0.36, 1]
const rise = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.9, ease },
}
const pad = (n) => String(n).padStart(2, '0')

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
  window.__lenis ? window.__lenis.scrollTo(el, { offset: id === 'preview' ? 0 : -110 }) : el.scrollIntoView({ behavior: 'smooth' })
}

export function Ring() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff4de" /><stop offset="1" stopColor="#c9a66b" /></linearGradient>
      </defs>
      <circle cx="32" cy="32" r="26" fill="none" stroke="url(#rg)" strokeWidth="3.2" />
      <path d="M24.5 19.5h7.5a12.5 12.5 0 0 1 0 25h-7.5z" fill="none" stroke="url(#rg)" strokeWidth="3.6" strokeLinejoin="round" />
    </svg>
  )
}

function Mask({ children, delay = 0 }) {
  return (
    <span className="reveal-mask">
      <motion.span initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ duration: 1.1, ease, delay }}>{children}</motion.span>
    </span>
  )
}

// small 3D tilt that follows the pointer
function useTilt(max = 5, base = { x: 0, y: 0 }) {
  const rx = useMotionValue(base.x), ry = useMotionValue(base.y)
  const sx = useSpring(rx, { stiffness: 120, damping: 18 }), sy = useSpring(ry, { stiffness: 120, damping: 18 })
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5
    ry.set(base.y + px * max * 2); rx.set(base.x - py * max * 2)
    e.currentTarget.style.setProperty('--gx', (px + 0.5) * 100 + '%')
    e.currentTarget.style.setProperty('--gy', (py + 0.5) * 100 + '%')
  }
  const onLeave = () => { rx.set(base.x); ry.set(base.y) }
  return { style: { rotateX: sx, rotateY: sy }, onMove, onLeave }
}

/* ---------- nav ---------- */
function Nav({ pct }) {
  return (
    <header className="nav">
      <div className="wrap">
        <motion.div className="nav-in" initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.9, ease }}>
          <div className="nav-l">
            <a href="#preview" className="logo" aria-label="Top" onClick={(e) => { e.preventDefault(); go('preview') }}><Ring /></a>
            <span className="nav-name">Daniyal Murtaza</span>
            <span className="live"><span className="gdot" /> LIVE UPDATE</span>
          </div>
          <nav className="nav-links">
            {[['preview', '3D Preview'], ['renders', 'Renders'], ['progress', 'Progress']].map(([id, l]) => (
              <a key={id} href={'#' + id} onClick={(e) => { e.preventDefault(); go(id) }}>{l}</a>
            ))}
          </nav>
          <div className="nav-r">
            <span className="mono">★ <b>{pct}%</b> · complete</span>
            <a className="btn" href="#renders" onClick={(e) => { e.preventDefault(); go('renders') }}><span className="lbl">Latest renders</span> <span aria-hidden>↓</span></a>
          </div>
        </motion.div>
      </div>
    </header>
  )
}

/* ---------- hero: 3D preview ---------- */
const DUR = 10
function Preview({ models }) {
  const groups = useMemo(() => {
    const g = {}
    models.forEach((m) => { g[m.group] = (g[m.group] || 0) + 1 })
    return [['All', models.length], ...Object.entries(g)]
  }, [models])
  const [filter, setFilter] = useState('All')
  const list = models.filter((m) => filter === 'All' || m.group === filter)
  const [i, setI] = useState(0)
  const [ready, setReady] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [held, setHeld] = useState(false)
  const mv = useRef(null)
  const cur = list[i % list.length]
  const next = () => setI((v) => (v + 1) % list.length)
  const prev = () => setI((v) => (v - 1 + list.length) % list.length)
  const tilt = useTilt(4, { x: 5, y: -7 })

  useEffect(() => {
    window.ModelViewerElement = { ...(window.ModelViewerElement || {}), dracoDecoderLocation: '/draco/' }
    import('@google/model-viewer').then(() => {
      const C = customElements.get('model-viewer')
      if (C) C.dracoDecoderLocation = '/draco/'
      setReady(true)
    })
  }, [])
  useEffect(() => { setLoaded(false); setHeld(false) }, [cur?.src])
  useEffect(() => {
    const el = mv.current
    if (!el) return
    const f = () => setLoaded(true)
    el.addEventListener('load', f)
    return () => el.removeEventListener('load', f)
  }, [ready, cur?.src])

  if (!cur) return null
  return (
    <section className="hero wrap" id="preview">
      <div className="grid-floor" />
      <motion.div className="hero-kick mono" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 0.8 }}>
        <span className="rdot" /> 3D preview · Products · Casoni Tower · NYC skyline
      </motion.div>
      <h1><Mask delay={0.1}>Innova Wall Video</Mask> <Mask delay={0.2}><em>Preview.</em></Mask></h1>

      <motion.div className="filters" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.8, ease }}>
        {groups.map(([g, n]) => (
          <button key={g} className={filter === g ? 'on' : ''} onClick={() => { setFilter(g); setI(0) }}>
            {filter === g && <motion.span layoutId="fpill" className="fpill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
            <span>{g}<sup>{n}</sup></span>
          </button>
        ))}
      </motion.div>

      <motion.div className="screen-wrap" initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 1.2, ease }}
        onPointerMove={tilt.onMove} onPointerLeave={tilt.onLeave}>
        <motion.div className="screen" style={tilt.style}>
          <div className="screen-in" data-cursor="DRAG" onPointerDown={() => setHeld(true)}>
            {ready && (
              <model-viewer
                ref={mv} key={cur.src} src={cur.src} alt={cur.title}
                camera-controls disable-zoom touch-action="pan-y" interaction-prompt="none"
                auto-rotate auto-rotate-delay="0" rotation-per-second="14deg"
                camera-orbit={cur.orbit || 'auto 72deg auto'}
                shadow-intensity="1" shadow-softness="0.8" exposure="1.1" environment-image="neutral" tone-mapping="neutral"
              />
            )}
            <AnimatePresence>{!loaded && <motion.div className="screen-load" exit={{ opacity: 0 }}>LOADING 3D…</motion.div>}</AnimatePresence>
            <div className="scan" />
            <div className="screen-tag"><span className="gdot" /><span className="mono">Live 3D · drag to spin</span></div>
          </div>
        </motion.div>
      </motion.div>

      <div className="hero-foot">
        <div className="onscreen">
          <div className="row1 mono"><span className="rdot" /> On screen · <b>{cur.title}</b></div>
          <div className="count">{pad((i % list.length) + 1)} <span>/</span> {pad(list.length)}</div>
          <div className="pbar">
            {loaded && !held
              ? <motion.i key={cur.src} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: DUR, ease: 'linear' }} onAnimationComplete={next} />
              : <i style={{ transform: `scaleX(${held ? 1 : 0})`, opacity: held ? 0.4 : 1 }} />}
          </div>
          <div className="mono" style={{ color: 'var(--muted)' }}>{filter} · {cur.group}</div>
        </div>
        <div className="center"><a className="btn" href="#renders" onClick={(e) => { e.preventDefault(); go('renders') }}>See latest renders <span aria-hidden>↓</span></a></div>
        <div className="arrows">
          <button className="round" aria-label="Previous model" onClick={prev}>←</button>
          <button className="round" aria-label="Next model" onClick={next}>→</button>
        </div>
      </div>
    </section>
  )
}

/* ---------- recent renders ---------- */
function Status({ s, label }) {
  const check = <svg viewBox="0 0 16 16"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
  if (s === 'approved') return <span className="status approved">{check} {label} approved</span>
  if (s === 'done') return <span className="status done">{check} {label} done · ready for review</span>
  return <span className="status working"><i /> Working on {label}</span>
}

function Recent({ c, open }) {
  const items = c.latest.media
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const cur = items[i] || items[0]
  const next = () => setI((v) => (v + 1) % items.length)
  const prev = () => setI((v) => (v - 1 + items.length) % items.length)
  const tilt = useTilt(3)
  useEffect(() => {
    if (!cur || cur.type === 'video' || paused) return
    const t = setTimeout(next, 5200)
    return () => clearTimeout(t)
  }, [i, paused, cur])
  if (!cur) return null
  const imgs = items.filter((m) => m.type !== 'video')
  const bg = cur.type === 'video' ? cur.poster : cur.src
  return (
    <section className="sec wrap" id="renders">
      <motion.div {...rise}>
        <div className="newest">
          <span className="tagnew">Newest version</span>
          <span className="mono">{fmtLong(c.latest.date)}</span>
          <Status s={c.latest.status} label={c.latest.statusLabel || 'this revision'} />
        </div>
        <div className="head">
          <h2 className="h2">Recent <em>renders.</em></h2>
          <p className="lead">{c.latest.title}{c.latest.text ? '. ' + c.latest.text : ''}</p>
        </div>
      </motion.div>

      <motion.div className="tv-wrap" {...rise} onPointerMove={tilt.onMove} onPointerLeave={(e) => { tilt.onLeave(e); setPaused(false) }} onPointerEnter={() => setPaused(true)}>
        <motion.div className="tv" style={tilt.style}>
          <div className="tv-in" data-cursor={cur.type === 'video' ? 'PLAY' : 'VIEW'}
            onClick={() => cur.type === 'video'
              ? open([{ src: cur.src, title: cur.caption, video: true }], 0)
              : open(imgs.map((m) => ({ src: m.src, title: m.caption })), imgs.indexOf(cur))}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={cur.src} style={{ position: 'absolute', inset: 0 }} initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease }}>
                {bg && <div className="bg" style={{ backgroundImage: `url(${bg})` }} />}
                {cur.type === 'video'
                  ? <video src={cur.src} poster={cur.poster} autoPlay muted playsInline onEnded={next} />
                  : <img src={cur.src} alt={cur.caption} />}
              </motion.div>
            </AnimatePresence>
            <div className="tv-glare" />
            <div className="tv-cap"><span className="mono">{cur.caption}</span><span className="mono">{pad(i + 1)} / {pad(items.length)}</span></div>
          </div>
        </motion.div>
      </motion.div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div className="strip" style={{ flex: 1 }}>
          {items.map((m, k) => (
            <button key={m.src} className={'mini' + (k === i ? ' on' : '')} onClick={() => setI(k)}>
              <div className="f"><img src={m.type === 'video' ? m.poster : m.src} alt="" loading="lazy" decoding="async" />{m.type === 'video' && <span className="pl">▶</span>}</div>
              <small>{m.caption}</small>
            </button>
          ))}
        </div>
        <div className="arrows" style={{ display: 'flex', gap: 10 }}>
          <button className="round" aria-label="Previous" onClick={prev}>←</button>
          <button className="round" aria-label="Next" onClick={next}>→</button>
        </div>
      </div>
    </section>
  )
}

/* ---------- all renders ---------- */
function Gallery({ c, open }) {
  const tags = useMemo(() => {
    const t = {}
    c.gallery.forEach((g) => { t[g.tag] = (t[g.tag] || 0) + 1 })
    return [['All', c.gallery.length], ...Object.entries(t)]
  }, [c.gallery])
  const [tag, setTag] = useState('All')
  const list = c.gallery.filter((g) => tag === 'All' || g.tag === tag)
  const wides = list.filter((g) => g.w / g.h > 2.5)
  const rest = list.filter((g) => g.w / g.h <= 2.5)
  const all = [...wides, ...rest]
  const tile = (g) => (
    <motion.button layout key={g.src} className="tile" data-cursor="VIEW"
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease }}
      onClick={() => open(all, all.indexOf(g))}>
      <div className="im"><img src={g.src} alt={g.title} width={g.w} height={g.h} loading="lazy" decoding="async" /></div>
      <figcaption>{g.title}</figcaption>
    </motion.button>
  )
  return (
    <section className="sec wrap" id="all">
      <motion.div className="head" {...rise}>
        <h2 className="h2">All <em>renders.</em></h2>
        <div className="chips">
          {tags.map(([t, n]) => <button key={t} className={t === tag ? 'on' : ''} onClick={() => setTag(t)}>{t}<sup>{n}</sup></button>)}
        </div>
      </motion.div>
      {wides.length > 0 && <div className="wides"><AnimatePresence mode="popLayout">{wides.map(tile)}</AnimatePresence></div>}
      <div className="masonry"><AnimatePresence mode="popLayout">{rest.map(tile)}</AnimatePresence></div>
    </section>
  )
}

function VCard({ v, open }) {
  const ref = useRef(null)
  return (
    <motion.button className="vcard" {...rise} data-cursor="PLAY"
      onMouseEnter={() => ref.current?.play().catch(() => {})}
      onMouseLeave={() => { if (ref.current) { ref.current.pause(); ref.current.currentTime = 0 } }}
      onClick={() => open([{ src: v.src, title: v.title, video: true }], 0)}>
      <div className="vbox"><video ref={ref} src={v.src} poster={v.poster} muted loop playsInline preload="none" /></div>
      <div className="vmeta">{v.title}<span>{fmt(v.date)}</span></div>
    </motion.button>
  )
}
function Videos({ c, open }) {
  if (!c.videos.length) return null
  return (
    <section className="sec wrap" id="videos">
      <motion.div className="head" {...rise}><h2 className="h2">Videos<em>.</em></h2></motion.div>
      <div className="vids">{c.videos.map((v) => <VCard key={v.src} v={v} open={open} />)}</div>
    </section>
  )
}

/* ---------- progress ---------- */
function Progress({ c, pct }) {
  const ph = [...c.phases].sort((a, b) => a.date.localeCompare(b.date))
  const lab = { done: 'Done', active: 'In progress', next: 'Up next' }
  const dl = { done: 'Done on', active: 'Target', next: 'Target' }
  return (
    <section className="sec wrap" id="progress">
      <motion.div className="pnote" {...rise}>
        <div>
          <div className="mono"><span className="rdot" style={{ marginRight: 10, verticalAlign: 'middle' }} />Written update · {fmtLong(c.project.lastUpdated)}</div>
          <h2 className="h2" style={{ marginTop: 18 }}>Progress<em>.</em></h2>
          {c.progressNote && <p>{c.progressNote}</p>}
        </div>
        <div className="pbig"><b>{pct}%</b><span className="mono">of the full project</span></div>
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
          <motion.div key={p.id} className={'row ' + p.status + (p.id === 'draft' ? ' key' : '')}
            initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-30px' }} transition={{ duration: 0.7, ease, delay: k * 0.04 }}>
            <span className="n">{pad(k + 1)}</span>
            <div>
              <h3>{p.title}</h3>
              {p.note && <div className="note">{p.note}</div>}
              {p.status === 'active' && <div className="ibar"><i style={{ width: (p.progress || 0) + '%' }} /></div>}
            </div>
            <span className={'st ' + p.status}>{p.status === 'active' ? <i /> : p.status === 'done' ? '✓' : null}{lab[p.status]}{p.status === 'active' ? ` · ${p.progress || 0}%` : ''}</span>
            <span className="d"><small>{dl[p.status]}</small>{fmtLong(p.date)}</span>
          </motion.div>
        ))}
      </div>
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
          <div className="lb-cap mono">{box.list[box.i].title}{box.list.length > 1 && ` · ${pad(box.i + 1)} / ${pad(box.list.length)}`}</div>
          {box.list.length > 1 && <>
            <button className="round p" aria-label="Previous" onClick={(e) => { e.stopPropagation(); setBox((b) => ({ ...b, i: (b.i - 1 + b.list.length) % b.list.length })) }}>←</button>
            <button className="round n" aria-label="Next" onClick={(e) => { e.stopPropagation(); setBox((b) => ({ ...b, i: (b.i + 1) % b.list.length })) }}>→</button>
          </>}
          <button className="round x" aria-label="Close" onClick={() => setBox(null)}>✕</button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ---------- footer ---------- */
function Footer({ c }) {
  const m = c.project.milestones
  const f = c.footer || {}
  const words = (f.title || 'Thank you.').split(' ')
  const last = words.pop()
  return (
    <footer className="foot wrap">
      <motion.div {...rise}>
        <div className="logo"><Ring /></div>
        <h2>{words.join(' ')} <em>{last}</em></h2>
        {f.note && <p className="note">{f.note}</p>}
        <a className="btn" href="#renders" onClick={(e) => { e.preventDefault(); go('renders') }}>See the latest work <span aria-hidden>↑</span></a>
      </motion.div>
      <motion.div className="dates" {...rise}>
        <div><span className="mono">First animation draft</span><b>{fmt(m.firstDraft)}</b><small>If everything is approved by then</small></div>
        <div><span className="mono">Final video</span><b>{fmt(m.finalVideo)}</b><small>{daysUntil(m.finalVideo)} days from today</small></div>
        <div><span className="mono">{c.project.event}</span><b>{fmt(m.expo)}</b><small>McCormick Place, Chicago</small></div>
      </motion.div>
      <div className="foot-row mono">
        <span>{c.project.client} · {c.project.screen}</span>
        <span>Daniyal Murtaza · updated {fmt(c.project.lastUpdated)}</span>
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
        <Preview models={c.models || []} />
        <Recent c={c} open={open} />
        <Progress c={c} pct={pct} />
        <Gallery c={c} open={open} />
        <Videos c={c} open={open} />
      </main>
      <Footer c={c} />
      <Lightbox box={box} setBox={setBox} />
    </>
  )
}
