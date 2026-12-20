// Premium motion pieces in the spirit of React Bits:
// Silk (WebGL), ShinyText, GradientText, BlurText, StarBorder, ClickSpark, VelocityMarquee, Preloader
import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useScroll, useVelocity, useSpring, useTransform, useMotionValue, useAnimationFrame, AnimatePresence, animate } from 'framer-motion'

const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ── Silk: flowing satin background drawn with a tiny WebGL shader ── */
const FRAG = `
precision highp float;
uniform vec2 r; uniform float t; uniform vec2 m;
void main(){
  vec2 uv = gl_FragCoord.xy / r;
  vec2 p = (gl_FragCoord.xy - .5*r) / r.y * 2.2;
  float tt = t * .16;
  vec2 q = p;
  q.x += .35*sin(q.y*1.6 + tt*1.8);
  q.y += .28*sin(q.x*1.2 - tt*1.4);
  q += .15*vec2(sin(q.y*3.1+tt), cos(q.x*2.7-tt));
  float a = sin(q.x*2.6 + sin(q.y*1.9 + tt)*1.6 + tt);
  float b = sin((q.x - q.y)*3.4 - tt*1.7);
  float folds = pow(a*.5+.5, 4.) * .9 + pow(b*.5+.5, 9.) * .55;
  vec3 base = vec3(.022,.023,.028);
  vec3 gold = vec3(.93,.80,.56);
  vec3 pearl = vec3(.72,.76,.86);
  vec3 col = base + gold*folds*.16 + pearl*pow(b*.5+.5,14.)*.05;
  vec2 mm = m / r; mm.y = 1.-mm.y;
  float d = distance(uv, mm);
  col += gold * .07 * smoothstep(.45, 0., d);
  col *= 1. - .55*pow(length(uv-.5)*1.15, 2.);
  gl_FragColor = vec4(col, 1.);
}`
export function Silk({ className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current
    const gl = c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!gl) return
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
    const pr = gl.createProgram()
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'))
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(pr); gl.useProgram(pr)
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uM = gl.getUniformLocation(pr, 'm')
    let mx = -9999, my = -9999, tmx = mx, tmy = my, raf, visible = true, t0 = performance.now()
    const size = () => { const d = Math.min(devicePixelRatio, 1.25); c.width = c.clientWidth * d; c.height = c.clientHeight * d; gl.viewport(0, 0, c.width, c.height) }
    size()
    const ro = new ResizeObserver(size); ro.observe(c)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(c)
    const pm = (e) => { const b = c.getBoundingClientRect(); const d = c.width / b.width; tmx = (e.clientX - b.left) * d; tmy = (e.clientY - b.top) * d }
    window.addEventListener('pointermove', pm, { passive: true })
    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      if (!visible) return
      mx += (tmx - mx) * .06; my += (tmy - my) * .06
      gl.uniform2f(uR, c.width, c.height); gl.uniform1f(uT, reduce ? 0 : (now - t0) / 1000); gl.uniform2f(uM, mx, my)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', pm) }
  }, [])
  return <canvas ref={ref} className={'silk ' + className} aria-hidden="true" />
}

/* ── ShinyText: a light sweep that passes across text ── */
export const ShinyText = ({ children, className = '' }) => <span className={'shiny ' + className}>{children}</span>

/* ── GradientText: slowly moving gold-pearl gradient fill ── */
export const GradientText = ({ children, className = '' }) => <span className={'gradtext ' + className}>{children}</span>

/* ── BlurText: words resolve from blur and rise in ── */
export function BlurText({ text, className = '', delay = 0, step = .07, wordClass = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const words = text.split(' ')
  return (
    <span ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i}>
          <motion.span aria-hidden="true" className={wordClass} style={{ display: 'inline-block' }}
            initial={{ opacity: 0, filter: 'blur(14px)', y: 22 }}
            animate={inView ? { opacity: 1, filter: 'blur(0px)', y: 0 } : {}}
            transition={{ duration: 1.1, delay: delay + i * step, ease: [.22, 1, .36, 1] }}>{w}</motion.span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  )
}

/* ── StarBorder: a glowing light that travels around a pill or card edge ── */
export function StarBorder({ as: Tag = 'div', className = '', children, speed = '6s', ...rest }) {
  return (
    <Tag className={'starb ' + className} style={{ '--sp': speed }} {...rest}>
      <span className="starb-b" aria-hidden="true" /><span className="starb-t" aria-hidden="true" />
      <span className="starb-in">{children}</span>
    </Tag>
  )
}

/* ── ClickSpark: tiny gold sparks wherever you click ── */
export function ClickSpark() {
  const [sparks, setSparks] = useState([])
  useEffect(() => {
    if (reduce) return
    const h = (e) => {
      const id = performance.now()
      setSparks(s => [...s.slice(-6), { id, x: e.clientX, y: e.clientY }])
      setTimeout(() => setSparks(s => s.filter(k => k.id !== id)), 700)
    }
    window.addEventListener('pointerdown', h)
    return () => window.removeEventListener('pointerdown', h)
  }, [])
  return (
    <div className="sparks" aria-hidden="true">
      {sparks.map(s => (
        <span key={s.id} style={{ left: s.x, top: s.y }}>
          {Array.from({ length: 8 }).map((_, i) => <i key={i} style={{ '--a': i * 45 + 'deg' }} />)}
        </span>
      ))}
    </div>
  )
}

/* ── VelocityMarquee: a text band whose speed reacts to scrolling ── */
export function VelocityMarquee({ text, base = 40 }) {
  const x = useMotionValue(0)
  const { scrollY } = useScroll()
  const v = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  const factor = useTransform(v, [-2000, 0, 2000], [-4, 1, 4], { clamp: false })
  const dir = useRef(1)
  useAnimationFrame((_, delta) => {
    if (reduce) return
    let f = factor.get(); if (f < 0) dir.current = -1; else if (f > 0) dir.current = 1
    let next = x.get() - dir.current * (base * (delta / 1000)) * Math.max(1, Math.abs(f))
    if (next < -50) next += 50; if (next > 0) next -= 50
    x.set(next)
  })
  const tx = useTransform(x, (val) => val + '%')
  return (
    <div className="vmq" aria-hidden="true">
      <motion.div className="vmq-t" style={{ x: tx }}>
        {Array.from({ length: 2 }).map((_, k) => (
          <span key={k}>{Array.from({ length: 4 }).map((__, j) => <span key={j}>{text}<i>✦</i></span>)}</span>
        ))}
      </motion.div>
    </div>
  )
}

/* ── Preloader: counts to 100, then the curtain lifts ── */
export function Preloader() {
  const [done, setDone] = useState(() => { try { return reduce || sessionStorage.getItem('pl') === '1' } catch { return true } })
  const [n, setN] = useState(0)
  useEffect(() => {
    if (done) return
    document.documentElement.style.overflow = 'hidden'
    const c = animate(0, 100, { duration: 1.7, ease: [.65, 0, .35, 1], onUpdate: v => setN(Math.round(v)),
      onComplete: () => { setTimeout(() => { setDone(true); try { sessionStorage.setItem('pl', '1') } catch {} document.documentElement.style.overflow = '' }, 250) } })
    return () => c.stop()
  }, [])
  return (
    <AnimatePresence>
      {!done && (
        <motion.div className="pre" exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 1, ease: [.76, 0, .24, 1] }}>
          <div className="pre-in">
            <span className="ring big" />
            <span className="pre-n">{n}</span>
            <span className="pre-t">Innova · Wall Video</span>
          </div>
          <div className="pre-bar"><i style={{ width: n + '%' }} /></div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
