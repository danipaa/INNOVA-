import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence, MotionConfig, animate, useInView, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import Lenis from 'lenis'
import Cursor from './Cursor.jsx'
import { Ring, Title, Counter, Magnetic, Card, Check, useTilt, rise, ease } from './ui.jsx'
import { fmt, daysUntil, overall, loadContent, isVideo, pad } from './lib.js'

function useLenis() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const l = new Lenis({ lerp: 0.12, smoothWheel: true })
    window.__lenis = l
    let id
    const raf = (t) => { l.raf(t); id = requestAnimationFrame(raf) }
    id = requestAnimationFrame(raf)
    return () => { cancelAnimationFrame(id); l.destroy(); window.__lenis = null }
  }, [])
}
const go = (id) => {
  const el = document.getElementById(id)
  if (!el) return
  window.__lenis ? window.__lenis.scrollTo(id === 'preview' ? 0 : el, { offset: 0, duration: 1.3 }) : el.scrollIntoView({ behavior: 'smooth' })
}
const link = (id) => ({ href: '#' + id, onClick: (e) => { e.preventDefault(); go(id) } })
const Eyebrow = ({ children }) => <motion.div className="mono eyebrow" {...rise()}><span className="rdot" />{children}</motion.div>

/* ---------- nav ---------- */
const LINKS = [['preview', '3D Preview'], ['animation', 'Animation'], ['ideas', 'Ideas'], ['render', 'Room color'], ['frames', 'Final frames'], ['next', 'Next steps'], ['feedback', 'Feedback']]
function Nav({ pct }) {
  const [on, setOn] = useState('preview')
  const { scrollYProgress } = useScroll()
  const sx = useSpring(scrollYProgress, { stiffness: 140, damping: 28 })
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    LINKS.forEach(([id]) => { const el = document.getElementById(id); el && io.observe(el) })
    return () => io.disconnect()
  }, [])
  return (
    <motion.header className="nav" initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.9, ease }}>
      <div className="nav-in">
        <div className="nav-l">
          <a className="logo" aria-label="Back to top" {...link('preview')}><Ring /></a>
          <span className="nav-name">Daniyal Murtaza</span>
          <span className="live"><span className="gdot" />LIVE UPDATE</span>
        </div>
        <nav className="nav-links">
          {LINKS.map(([id, l]) => (
            <a key={id} className={on === id ? 'on' : ''} {...link(id)}>
              {on === id && <motion.i layoutId="navpill" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}<span>{l}</span>
            </a>
          ))}
        </nav>
        <div className="nav-r">
          <span className="mono pc"><b>{pct}%</b> complete</span>
          <Magnetic className="sm" {...link('animation')}>Watch preview</Magnetic>
        </div>
        <motion.span className="nav-bar" style={{ scaleX: sx }} />
      </div>
    </motion.header>
  )
}

/* ---------- hero: static 3D screen ---------- */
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
  const [loaded, setLoaded] = useState('')
  const [held, setHeld] = useState(false)
  const mv = useRef(null), sec = useRef(null)
  const seen = useInView(sec, { amount: 0.4 })
  const narrow = useMemo(() => innerWidth < 640, [])
  const cur = list[i % list.length]
  const step = (n) => { setHeld(false); setI((v) => (v + n + list.length) % list.length) }

  useEffect(() => {
    // read by model-viewer while it loads, so it has to be set first
    window.ModelViewerElement = { ...(window.ModelViewerElement || {}), dracoDecoderLocation: '/draco/' }
    import('@google/model-viewer').then(() => {
      const C = customElements.get('model-viewer')
      if (C) C.dracoDecoderLocation = '/draco/'
      setReady(true)
    })
  }, [])
  useEffect(() => {
    const el = mv.current
    if (!el || !cur) return
    const f = () => setLoaded(cur.src)
    el.addEventListener('load', f)
    return () => el.removeEventListener('load', f)
  }, [ready, cur?.src])

  if (!cur) return null
  const isIn = loaded === cur.src
  return (
    <section className="hero" id="preview" ref={sec}>
      <div className="grid-floor" />
      <div className="wrap hero-c">
        <motion.div className="mono kick" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 0.8 }}><span className="rdot" />3D preview · Products · Casoni Tower · NYC skyline</motion.div>
        <Title as="h1" text="Innova Wall Video *Preview.*" delay={0.15} />
        <motion.div className="filters" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.8, ease }}>
          {groups.map(([g, n]) => (
            <button key={g} className={filter === g ? 'on' : ''} onClick={() => { setFilter(g); setI(0); setHeld(false) }}>
              {filter === g && <motion.i layoutId="fpill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
              <span>{g}<sup>{n}</sup></span>
            </button>
          ))}
        </motion.div>

        <motion.div className="screen" initial={{ opacity: 0, scale: 0.94, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: 0.5, duration: 1.2, ease }}>
          <div className="screen-in" data-cursor="DRAG" onPointerDown={() => setHeld(true)}>
            <AnimatePresence mode="popLayout">
              {ready && (
                <motion.div key={cur.src} className="mv" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: isIn ? 1 : 0, scale: isIn ? 1 : 0.9 }} exit={{ opacity: 0, scale: 1.06 }} transition={{ duration: 0.7, ease }}>
                  <model-viewer ref={mv} src={cur.src} alt={cur.title}
                    camera-controls disable-zoom touch-action="pan-y" interaction-prompt="none"
                    auto-rotate auto-rotate-delay="0" rotation-per-second="16deg"
                    camera-orbit={narrow ? (cur.orbit || '35deg 72deg 74%').replace(/\S+$/, '104%') : cur.orbit || '35deg 72deg 74%'} min-camera-orbit="auto auto 10%"
                    shadow-intensity="0.7" shadow-softness="1" exposure={cur.exposure || 1.15} environment-image="neutral" />
                </motion.div>
              )}
            </AnimatePresence>
            {!isIn && <div className="screen-load mono"><i />Loading 3D</div>}
          </div>
        </motion.div>

        <motion.div className="hero-foot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8, duration: 0.8 }}>
          <div className="onscreen">
            <div className="mono r1"><span className="rdot" />On screen · <AnimatePresence mode="wait"><motion.b key={cur.title} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>{cur.title}</motion.b></AnimatePresence></div>
            <div className="r2"><span className="count">{pad((i % list.length) + 1)}<em>/</em>{pad(list.length)}</span>
              <span className="pbar">{isIn && !held && seen && list.length > 1 && <motion.i key={cur.src + filter} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: DUR, ease: 'linear' }} onAnimationComplete={() => step(1)} />}</span>
            </div>
          </div>
          <div className="mid"><Magnetic {...link('animation')}>Watch the animation <span aria-hidden="true">↓</span></Magnetic></div>
          <div className="arrows">
            <button className="round" aria-label="Previous model" onClick={() => step(-1)}>←</button>
            <button className="round" aria-label="Next model" onClick={() => step(1)}>→</button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* ---------- animation: LED screen that tilts in 3D ---------- */
function Led({ a }) {
  const vid = useRef(null), glow = useRef(null), stage = useRef(null), bar = useRef(null), clock = useRef(null), swipe = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [near, setNear] = useState(false)
  const [ch, setCh] = useState(0)
  const stopped = useRef(false)
  const small = useMemo(() => innerWidth < 760, [])
  const tilt = useTilt(6)
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start 1.05', 'start 0.35'] })
  const s = useSpring(scrollYProgress, { stiffness: 110, damping: 24 })
  const inX = useTransform(s, [0, 1], [38, 0]), inS = useTransform(s, [0, 1], [0.82, 1]), inO = useTransform(s, [0, 0.5], [0, 1])
  const liftX = useTransform(tilt.sx, [-0.5, 0.5], [14, -14]), liftY = useTransform(tilt.sy, [-0.5, 0.5], [10, -10])

  // load just before it is needed, play only while visible
  useEffect(() => {
    const el = stage.current
    const a1 = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '700px' })
    const a2 = new IntersectionObserver(([e]) => { const v = vid.current; if (!v) return; if (e.isIntersecting && !stopped.current) v.play().catch(() => {}); else v.pause() }, { threshold: 0.35 })
    a1.observe(el); a2.observe(el)
    return () => { a1.disconnect(); a2.disconnect() }
  }, [near])

  // scrub bar, timecode, chapters and the soft light the screen throws around itself
  useEffect(() => {
    if (!playing) return
    let id, last = 0
    const g = glow.current?.getContext('2d')
    const tick = (t) => {
      const v = vid.current
      if (v && v.duration) {
        bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`
        if (t - last > 110) {
          last = t
          clock.current.textContent = `00:${pad(Math.floor(v.currentTime))} / 00:${pad(Math.round(v.duration))}`
          let k = 0
          a.chapters.forEach((c, n) => { if (v.currentTime >= c.t - 0.05) k = n })
          setCh(k)
          try { g?.drawImage(v, 0, 0, 40, 9) } catch {}
        }
      }
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [playing, a])

  useEffect(() => { dispatchEvent(new Event('cursor-refresh')) }, [playing])
  // phones: start centred, since the screen is wider than the display
  useEffect(() => { const w = swipe.current; if (w) w.scrollLeft = (w.scrollWidth - w.clientWidth) / 2 }, [])

  const toggle = () => { const v = vid.current; if (!v) return; if (v.paused) { stopped.current = false; v.play().catch(() => {}) } else { stopped.current = true; v.pause() } }
  const seek = (t) => { const v = vid.current; if (!v || !v.duration) return; v.currentTime = t; stopped.current = false; v.play().catch(() => {}); bar.current.style.transform = `scaleX(${t / v.duration})` }
  const full = () => { const v = vid.current; if (!v) return; (v.requestFullscreen || v.webkitEnterFullscreen || (() => {})).call(v) }

  return (
    <div className="led-area" ref={stage}>
      <div className="led-swipe" ref={swipe}>
        <motion.div className="led-stage" style={{ rotateX: inX, scale: inS, opacity: inO, transformPerspective: 1300 }} {...tilt.bind}>
          <motion.div className="led" style={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY }}>
            <canvas ref={glow} className="led-glow" width="40" height="9" aria-hidden="true" />
            <div className="led-body">
              <div className="led-view" data-cursor={playing ? 'PAUSE' : 'PLAY'} onClick={toggle} role="button" tabIndex={0} aria-label={playing ? 'Pause preview' : 'Play preview'} onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle() } }}>
                <video ref={vid} src={near ? (small && a.small ? a.small : a.src) : undefined} poster={a.poster} muted loop playsInline preload="auto" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
                <motion.span className="led-glare" style={{ x: tilt.glareX }} aria-hidden="true" />
              </div>
            </div>
            <motion.span className="led-frame" style={{ x: liftX, y: liftY, z: 60 }} aria-hidden="true"><i /><i /><i /><i /></motion.span>
          </motion.div>
        </motion.div>
      </div>

      <motion.div className="led-ctrl" {...rise(0.15)}>
        <button className="round" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <svg viewBox="0 0 16 16"><path d="M4.5 3h2.4v10H4.5zM9.1 3h2.4v10H9.1z" /></svg> : <svg viewBox="0 0 16 16"><path d="M5 3l8 5-8 5z" /></svg>}</button>
        <div className="track">
          <div className="line" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * (vid.current?.duration || 0)) }}><i ref={bar} /></div>
          <div className="chs">
            {a.chapters.map((c, k) => (
              <button key={c.title} className={k === ch ? 'on' : ''} onClick={() => seek(c.t)}>
                {k === ch && <motion.i layoutId="chpill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}<span>{c.title}</span>
              </button>
            ))}
          </div>
        </div>
        <span className="mono tc" ref={clock}>00:00</span>
        <button className="round" onClick={full} aria-label="Full screen"><svg viewBox="0 0 16 16" className="ln"><path d="M6 2.5H2.5V6M10 2.5h3.5V6M6 13.5H2.5V10M10 13.5h3.5V10" /></svg></button>
      </motion.div>
    </div>
  )
}
function Animation({ a }) {
  return (
    <section className="sec" id="animation">
      <div className="wrap head">
        <div><Eyebrow>{a.eyebrow}</Eyebrow><Title text={a.title} /></div>
        <motion.div className="side" {...rise(0.1)}><p>{a.text}</p><div className="specs mono">{a.specs.map((x) => <span key={x}>{x}</span>)}</div></motion.div>
      </div>
      <Led a={a} />
    </section>
  )
}

/* ---------- preview against render ---------- */
function Compare({ r, open, what = "The room", tall }) {
  const box = useRef(null)
  const inView = useInView(box, { once: true, amount: 0.7 })
  const pos = useMotionValue(96)
  const clip = useTransform(pos, (v) => `inset(0 0 0 ${v}%)`)
  const left = useTransform(pos, (v) => v + '%')
  const la = useTransform(pos, [6, 18], [0, 1]), ra = useTransform(pos, [82, 94], [1, 0])
  const intro = useRef(null)
  useEffect(() => {
    if (!inView) return
    intro.current = animate(pos, [96, 14, 46], { duration: 3.2, times: [0, 0.6, 1], ease: 'easeInOut', delay: 0.4 })
    return () => intro.current?.stop()
  }, [inView])
  const at = (e) => { const b = box.current.getBoundingClientRect(); pos.set(Math.max(0, Math.min(100, ((e.clientX - b.left) / b.width) * 100))) }
  return (
    <motion.div className="cmp-wrap" initial={{ opacity: 0, clipPath: 'inset(0 12% 0 12% round 26px)' }} whileInView={{ opacity: 1, clipPath: 'inset(0 0% 0 0% round 26px)' }} viewport={{ once: true, margin: '-10% 0px' }} transition={{ duration: 1.2, ease }}>
      <div className={"cmp" + (tall ? " tall" : "")} ref={box} data-cursor="DRAG"
        onPointerDown={(e) => { intro.current?.stop(); e.currentTarget.setPointerCapture(e.pointerId); at(e) }}
        onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) at(e) }}>
        <img src={r.before} alt={what + ", " + (r.beforeLabel || "preview").toLowerCase()} draggable="false" />
        <motion.img src={r.after} alt={what + ", " + (r.afterLabel || "rendered").toLowerCase()} draggable="false" style={{ clipPath: clip }} />
        <motion.span className="tag l mono" style={{ opacity: la }}>{r.beforeLabel || 'Preview'}</motion.span>
        <motion.span className="tag r mono" style={{ opacity: ra }}>{r.afterLabel || 'Rendered'}</motion.span>
        <motion.span className="handle" style={{ left }}><b tabIndex={0} role="slider" aria-label="Compare before and after" aria-valuemin={0} aria-valuemax={100} aria-valuenow={50}
          onKeyDown={(e) => { const d = e.key === 'ArrowLeft' ? -5 : e.key === 'ArrowRight' ? 5 : 0; if (d) { e.preventDefault(); intro.current?.stop(); pos.set(Math.max(0, Math.min(100, pos.get() + d))) } }}>↔</b></motion.span>
      </div>
      <button className="cmp-open" onClick={() => open([{ src: r.after, title: what + ', ' + (r.afterLabel || 'rendered').toLowerCase(), pano: !tall }], 0)}>Open full size ↗</button>
    </motion.div>
  )
}
function Fixes({ f }) {
  return (
    <section className="fixes wrap" id="notes">
      <div className="head"><div><Eyebrow>{f.eyebrow}</Eyebrow><Title text={f.title} /></div></div>
      <div className="fx-grid">
        {f.items.map((x, k) => (
          <Card key={x.title} className="fx" {...rise(0.07 * k)}>
            <motion.svg viewBox="0 0 24 24" aria-hidden="true" initial="h" whileInView="s" viewport={{ once: true, amount: 0.8 }}><motion.path d="M5 12.5l4.6 4.6L19 7.6" variants={{ h: { pathLength: 0 }, s: { pathLength: 1 } }} transition={{ duration: 0.6, delay: 0.25 + 0.12 * k, ease }} /></motion.svg>
            <h3>{x.title}</h3><p>{x.text}</p>
          </Card>
        ))}
      </div>
    </section>
  )
}
function Render({ r, open }) {
  return (
    <section className="sec" id="render">
      <div className="wrap">
        <div className="head"><div><Eyebrow>{r.eyebrow}</Eyebrow><Title text={r.title} /></div><motion.p className="side" {...rise(0.1)}>{r.text}</motion.p></div>
      </div>
      <div className="wrap wide"><Compare r={r} open={open} /></div>
    </section>
  )
}

/* ---------- final frames: a reel that turns as you scroll ---------- */
function Frame({ f, k, n, p, gap, onOpen, go }) {
  const d = useTransform(p, (v) => k - v)
  const y = useTransform(d, (v) => v * gap)
  const rotateX = useTransform(d, (v) => Math.max(-52, Math.min(52, v * -34)))
  const scale = useTransform(d, (v) => Math.max(0.74, 1 - Math.abs(v) * 0.13))
  const opacity = useTransform(d, (v) => Math.max(0, 1 - Math.abs(v) * 0.62))
  const visibility = useTransform(d, (v) => (Math.abs(v) > 1.7 ? 'hidden' : 'visible'))
  const cap = useTransform(d, (v) => Math.max(0, 1 - Math.abs(v) * 2.6))
  const zIndex = useTransform(d, (v) => 20 - Math.round(Math.abs(v) * 4))
  return (
    <motion.figure className="fr" style={{ y, rotateX, scale, opacity, visibility, zIndex, transformPerspective: 1500 }}>
      <button className="fr-im" data-cursor="VIEW" onClick={() => (Math.abs(d.get()) < 0.5 ? onOpen() : go())} aria-label={'Open frame ' + (k + 1) + ', ' + f.title}>
        <img src={f.src} alt={f.title} width="2400" height="420" decoding="async" />
      </button>
      <motion.figcaption style={{ opacity: cap }}><span className="mono">{pad(k + 1)} / {pad(n)}</span><b>{f.title}</b><span>{f.note}</span></motion.figcaption>
    </motion.figure>
  )
}
function Ideas({ d, open }) {
  let n = 0
  return (
    <section className="sec" id="ideas">
      <div className="wrap">
        <div className="head"><div><Eyebrow>{d.eyebrow}</Eyebrow><Title text={d.title} /></div><motion.p className="side" {...rise(0.1)}>{d.text}</motion.p></div>
        <div className="ideas">
          {d.items.map((x) => (
            <motion.article key={x.k} className="idea" {...rise(0.05)}>
              <div className="idea-h"><h3><Rich text={x.title} /></h3><p>{x.text}</p></div>
              <div className={'idea-v' + (x.images.length === 2 && !/callouts/.test(x.k) ? ' two' : '')}>
                {x.images.map((i) => (
                  <figure key={i.src}><button type="button" onClick={() => open({ src: i.src, title: i.label, pano: !/door|couple/.test(i.src) })} aria-label={'Open ' + i.label}><img src={i.src} alt={i.label} loading="lazy" /></button><figcaption>{i.label}</figcaption></figure>
                ))}
              </div>
              {x.steps && <ol className="idea-s">{x.steps.map((t, k) => <li key={t}><b>{k + 1}</b>{t}</li>)}</ol>}
              {x.ask && <p className="idea-q"><b>{++n}</b>{x.ask}</p>}
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
const Rich = ({ text }) => text.split('*').map((t, i) => (i % 2 ? <em key={i}>{t}</em> : t))
function Couple({ c, open }) {
  const items = c.items.filter((x) => x.before && x.after)
  return (
    <section className="sec" id="couple">
      <div className="wrap">
        <div className="head"><div><Eyebrow>{c.eyebrow}</Eyebrow><Title text={c.title} /></div><motion.p className="side" {...rise(0.1)}>{c.text}</motion.p></div>
        <div className={'cp' + (items.length === 1 ? ' one' : '')}>
          {items.map((x, k) => (
            <figure key={k}><Compare r={{ ...x, beforeLabel: c.beforeLabel, afterLabel: c.afterLabel }} what={x.name} tall open={open} /><figcaption>{x.name}</figcaption></figure>
          ))}
        </div>
      </div>
    </section>
  )
}
function Frames({ f, open }) {
  const ref = useRef(null), stage = useRef(null)
  const n = f.items.length
  const flat = useMemo(() => innerWidth < 860 || innerHeight < 560 || matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const [gap, setGap] = useState(300)
  const [on, setOn] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  // hold each frame for a moment, then roll to the next
  const target = useTransform(scrollYProgress, (v) => { const x = Math.max(0, Math.min(1, v)) * (n - 1), i = Math.floor(x), t = Math.max(0, Math.min(1, (x - i - 0.24) / 0.52)); return i + t * t * (3 - 2 * t) })
  const p = useSpring(target, { stiffness: 170, damping: 30, mass: 0.5 })
  useEffect(() => p.on('change', (v) => setOn(Math.max(0, Math.min(n - 1, Math.round(v))))), [p, n])
  useEffect(() => {
    if (flat) return
    const m = () => { const im = stage.current?.querySelector('.fr-im'); if (im) setGap(im.offsetHeight + 84) }
    m(); const ro = new ResizeObserver(m); ro.observe(stage.current); return () => ro.disconnect()
  }, [flat])
  const list = f.items.map((x) => ({ src: x.full || x.src, title: x.title, pano: true }))
  const jump = (k) => { const el = ref.current, y = el.getBoundingClientRect().top + scrollY + ((el.offsetHeight - innerHeight) * k) / (n - 1); window.__lenis ? window.__lenis.scrollTo(y, { duration: 1 }) : scrollTo({ top: y, behavior: 'smooth' }) }
  return (
    <section className="sec" id="frames">
      <div className="wrap head"><div><Eyebrow>{f.eyebrow}</Eyebrow><Title text={f.title} /></div><motion.p className="side" {...rise(0.1)}>{f.text}</motion.p></div>
      {flat ? (
        <div className="wrap flat">
          {f.items.map((x, k) => (
            <motion.figure key={x.src} {...rise()}>
              <button onClick={() => open(list, k)} aria-label={'Open frame ' + (k + 1) + ', ' + x.title}><img src={x.src} alt={x.title} loading="lazy" decoding="async" style={{ objectPosition: (x.focus ?? 50) + '% 50%' }} /></button>
              <figcaption><span className="mono">{pad(k + 1)} / {pad(n)}</span><b>{x.title}</b><span>{x.note}</span></figcaption>
            </motion.figure>
          ))}
        </div>
      ) : (
        <div className="reel" ref={ref} style={{ height: `calc(100svh + ${(n - 1) * 46}vh)` }}>
          <div className="reel-in" ref={stage}>
            {f.items.map((x, k) => <Frame key={x.src} f={x} k={k} n={n} p={p} gap={gap} onOpen={() => open(list, k)} go={() => jump(k)} />)}
            <div className="reel-nav">
              {f.items.map((x, k) => <button key={x.src} className={k === on ? 'on' : ''} onClick={() => jump(k)} aria-label={'Go to frame ' + (k + 1)} aria-current={k === on}><i /></button>)}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
function Before({ r }) {
  return (
    <section className="cards">
      <div className="wrap two">
        <Card {...rise(0)}><span className="mono">{r.timeframeLabel}</span><h3>{r.timeframe || r.timeframeEmpty}</h3><p>{r.timeframeNote}</p></Card>
        <Card {...rise(0.08)} className="warm"><span className="mono">Before we render</span><h3>{r.changesTitle}</h3><p>{r.changesText}</p><a className="tl" {...link('feedback')}>Leave a note <span aria-hidden="true">→</span></a></Card>
      </div>
    </section>
  )
}

/* ---------- selected work ---------- */
function Pick({ g, k, onOpen }) {
  const ref = useRef(null), vid = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-5%', '5%'])
  const inView = useInView(ref, { amount: 0.3 })
  const v = isVideo(g.src)
  useEffect(() => { const e = vid.current; if (!e) return; inView ? e.play().catch(() => {}) : e.pause() }, [inView])
  const r = g.w / g.h
  return (
    <motion.button ref={ref} className={'pick ' + (r > 3 ? 'pano' : r > 1.7 ? 'wide' : r > 1 ? 'std' : 'tall')} data-cursor={v ? 'PLAY' : 'VIEW'} onClick={onOpen}
      initial={{ opacity: 0, y: 50, scale: 0.96 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, margin: '-6% 0px' }} transition={{ duration: 1, ease, delay: (k % 3) * 0.08 }}>
      <motion.span className="im" style={{ y }}>
        {v ? <video ref={vid} src={g.src} poster={g.poster} muted loop playsInline preload="none" /> : <img src={g.src} alt={g.title} loading="lazy" decoding="async" />}
      </motion.span>
      <span className="cap">{g.title}<i aria-hidden="true">↗</i></span>
    </motion.button>
  )
}
function Picks({ p, open }) {
  const list = p.items.map((g) => ({ src: g.src, title: g.title, video: isVideo(g.src) }))
  return (
    <section className="sec wrap" id="work">
      <div className="head"><div><Eyebrow>{p.eyebrow}</Eyebrow><Title text={p.title} /></div></div>
      <div className="bento">{p.items.map((g, k) => <Pick key={g.src} g={g} k={k} onOpen={() => open(list, k)} />)}</div>
    </section>
  )
}

/* ---------- what we achieved ---------- */
function Achieved({ c }) {
  const a = c.achieved
  const done = c.phases.filter((p) => p.status === 'done' || p.status === 'review')
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.75', 'end 0.6'] })
  const sy = useSpring(scrollYProgress, { stiffness: 120, damping: 26 })
  return (
    <section className="sec wrap" id="done">
      <div className="ach">
        <div className="ach-l">
          <Eyebrow>{a.eyebrow}</Eyebrow><Title text={a.title} />
          <motion.p {...rise(0.1)}>{a.text}</motion.p>
          <div className="stats">{a.stats.map((x, k) => <motion.div key={x.l} {...rise(0.06 * k)}><b><Counter to={+x.n || 0} /></b><span>{x.l}</span></motion.div>)}</div>
        </div>
        <ol className="tline" ref={ref}>
          <span className="rail" aria-hidden="true"><motion.i style={{ scaleY: sy }} /></span>
          {done.map((p) => (
            <motion.li key={p.id} initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-12% 0px' }} transition={{ duration: 0.8, ease }}>
              <span className="node"><Check /></span>
              <div><h3>{p.title}</h3>{p.note && <p>{p.id === 'preview' ? 'Both shots, combined in one video' : p.note}</p>}</div>
              <time className="mono">{fmt(p.date)}</time>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ---------- remaining steps and approval countdown ---------- */
function Countdown({ from, to }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const [n, setN] = useState(from)
  useEffect(() => {
    if (!inView || n <= to) return
    const t = setTimeout(() => setN(n - 1), n === from ? 500 : 420)
    return () => clearTimeout(t)
  }, [inView, n, to, from])
  return (
    <span className="cd" ref={ref} aria-label={String(to)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.b key={n} aria-hidden="true" initial={{ y: '-70%', opacity: 0, filter: 'blur(8px)' }} animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }} exit={{ y: '70%', opacity: 0, filter: 'blur(8px)' }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}>{n}</motion.b>
      </AnimatePresence>
    </span>
  )
}
const LAB = { review: 'Needs your approval', active: 'In progress', next: 'Up next' }
function Next({ c, pct }) {
  const a = c.approvals
  const left = c.phases.filter((p) => p.status !== 'done')
  const ap = left.filter((p) => p.approval).length
  const R = 88
  return (
    <section className="sec wrap" id="next">
      <div className="head"><div><Eyebrow>{a.eyebrow}</Eyebrow><Title text={a.title} /></div><motion.p className="side" {...rise(0.1)}>{a.text}</motion.p></div>
      <div className="nx">
        <Card className="ring" {...rise()}>
          <div className="dial">
            <svg viewBox="0 0 200 200" aria-hidden="true">
              <defs><linearGradient id="dg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff4de" /><stop offset="1" stopColor="#c9a66b" /></linearGradient></defs>
              <circle cx="100" cy="100" r={R} className="bgc" />
              <motion.circle cx="100" cy="100" r={R} className="fgc" stroke="url(#dg)" initial={{ pathLength: 0 }} whileInView={{ pathLength: pct / 100 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 2, ease }} />
            </svg>
            <div className="dial-in"><Countdown from={ap + 3} to={ap} /><span className="mono">{ap === 1 ? 'approval to go' : 'approvals to go'}</span></div>
          </div>
          <div className="ring-f"><div><b><Counter to={pct} />%</b><span>of the project complete</span></div><div><b><Counter to={daysUntil(c.project.milestones.expo)} /></b><span>days to {c.project.event}</span></div></div>
        </Card>
        <div className="steps">
          {left.map((p, k) => (
            <Card key={p.id} className={'step ' + p.status} {...rise(0.07 * k)}>
              <span className="mono n">{pad(k + 1)}</span>
              <div><h3>{p.title}</h3>{p.note && <p>{p.note}</p>}</div>
              <span className={'st ' + p.status}><i />{LAB[p.status]}</span>
              {p.date && p.status !== 'review' && <time className="mono">{fmt(p.date)}</time>}
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- feedback ---------- */
function Feedback({ f }) {
  const [sel, setSel] = useState([])
  const [txt, setTxt] = useState('')
  const [ok, setOk] = useState(false)
  const area = useRef(null)
  const note = [sel.length ? sel.map((s) => '• ' + s).join('\n') : '', txt.trim()].filter(Boolean).join('\n\n')
  const copy = async () => {
    if (!note) return area.current?.focus()
    const body = 'Feedback on the Innova wall video preview:\n' + note
    try { await navigator.clipboard.writeText(body) } catch {
      const t = document.createElement('textarea'); t.value = body; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove()
    }
    setOk(true); setTimeout(() => setOk(false), 2600)
  }
  return (
    <section className="sec wrap" id="feedback">
      <Card className="fb" {...rise()}>
        <div className="fb-l"><Eyebrow>{f.eyebrow}</Eyebrow><Title text={f.title} /><motion.p {...rise(0.1)}>{f.text}</motion.p></div>
        <div className="fb-r">
          <div className="chips">
            {f.chips.map((x) => { const on = sel.includes(x); return <motion.button key={x} whileTap={{ scale: 0.94 }} className={on ? 'on' : ''} aria-pressed={on} onClick={() => setSel(on ? sel.filter((s) => s !== x) : [...sel, x])}>{x}</motion.button> })}
          </div>
          <textarea ref={area} rows="4" value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Write your notes here" aria-label="Your notes" />
          <div className="fb-b">
            <Magnetic onClick={copy}><AnimatePresence mode="wait" initial={false}><motion.span key={ok ? 1 : 0} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>{ok ? 'Copied, paste it in Upwork' : 'Copy my feedback'}</motion.span></AnimatePresence></Magnetic>
            <small>{f.help}</small>
          </div>
        </div>
      </Card>
    </section>
  )
}

function Footer({ c }) {
  const f = c.footer
  const w = (f.title || '').split(' '), last = w.pop()
  return (
    <footer className="foot wrap">
      <motion.div className="logo" initial={{ opacity: 0, rotate: -90, scale: 0.7 }} whileInView={{ opacity: 1, rotate: 0, scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, ease }}><Ring /></motion.div>
      <Title text={`${w.join(' ')} *${last}*`} />
      <motion.p {...rise(0.1)}>{f.note}</motion.p>
      <div className="foot-row mono"><span>{c.project.client} · {c.project.event}</span><span>Daniyal Murtaza · Updated {fmt(c.project.lastUpdated)}</span></div>
    </footer>
  )
}

/* ---------- lightbox ---------- */
function Lightbox({ box, setBox }) {
  const step = (n) => setBox((b) => ({ ...b, i: (b.i + n + b.list.length) % b.list.length }))
  useEffect(() => {
    if (!box) return
    window.__lenis?.stop()
    const k = (e) => { if (e.key === 'Escape') setBox(null); if (box.list.length > 1 && e.key === 'ArrowRight') step(1); if (box.list.length > 1 && e.key === 'ArrowLeft') step(-1) }
    addEventListener('keydown', k)
    return () => { removeEventListener('keydown', k); window.__lenis?.start() }
  }, [!!box])
  const it = box?.list[box.i]
  return (
    <AnimatePresence>
      {box && (
        <motion.div className="lb" role="dialog" aria-modal="true" aria-label={it.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onClick={() => setBox(null)}>
          <AnimatePresence mode="wait">
            <motion.div key={box.i} className={'lb-m' + (it.pano ? ' pano' : '')} initial={{ opacity: 0, scale: 0.94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.4, ease }} onClick={(e) => e.stopPropagation()}>
              {it.video ? <video src={it.src} controls autoPlay loop playsInline /> : <img src={it.src} alt={it.title} />}
            </motion.div>
          </AnimatePresence>
          <div className="lb-cap mono">{it.title}</div>
          {box.list.length > 1 && <><button className="round p" aria-label="Previous" onClick={(e) => { e.stopPropagation(); step(-1) }}>←</button><button className="round n" aria-label="Next" onClick={(e) => { e.stopPropagation(); step(1) }}>→</button></>}
          <button className="round x" aria-label="Close" onClick={() => setBox(null)}>✕</button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function App() {
  const [c, setC] = useState(null)
  const [box, setBox] = useState(null)
  useLenis()
  useEffect(() => { loadContent().then(setC) }, [])
  const open = (list, i) => setBox({ list, i })
  if (!c) return <Cursor />
  const pct = overall(c.phases), hid = c.hidden || {}
  return (
    <MotionConfig reducedMotion="user">
      <Cursor />
      <Nav pct={pct} />
      <main>
        <Preview models={c.models || []} />
        <Animation a={c.animation} />
        {!hid.ideas && c.ideas?.items.length > 0 && <Ideas d={c.ideas} open={open} />}
        {!hid.fixes && c.fixes?.items.length > 0 && <Fixes f={c.fixes} />}
        {!hid.couple && c.couple?.items.some((x) => x.before && x.after) && <Couple c={c.couple} open={open} />}
        {!hid.render && <Render r={c.render} open={open} />}
        {!hid.frames && c.frames?.items.length > 0 && <Frames f={c.frames} open={open} />}
        <Before r={c.render} />
        {!hid.picks && c.picks.items.length > 0 && <Picks p={c.picks} open={open} />}
        <Next c={c} pct={pct} />
        <Achieved c={c} />
        <Feedback f={c.feedback} />
      </main>
      <Footer c={c} />
      <Lightbox box={box} setBox={setBox} />
    </MotionConfig>
  )
}
