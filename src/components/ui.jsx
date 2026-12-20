import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useScroll, useInView, animate, useTransform } from 'framer-motion'

const fine = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

/* Custom cursor: a dot plus a lagging ring that grows over interactive things */
export function Cursor() {
  const x = useMotionValue(-100), y = useMotionValue(-100)
  const rx = useSpring(x, { stiffness: 260, damping: 26, mass: .5 })
  const ry = useSpring(y, { stiffness: 260, damping: 26, mass: .5 })
  const [mode, setMode] = useState('')
  useEffect(() => {
    if (!fine) return
    const move = (e) => {
      x.set(e.clientX); y.set(e.clientY)
      const t = e.target.closest && e.target.closest('[data-cursor], a, button, video, model-viewer, input')
      setMode(t ? (t.getAttribute('data-cursor') || 'hover') : '')
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])
  if (!fine) return null
  return (
    <>
      <motion.div className="cur-dot" style={{ x, y }} />
      <motion.div className={'cur-ring ' + mode} style={{ x: rx, y: ry }}>
        {mode === 'view' && <span>View</span>}
        {mode === 'drag' && <span>Drag</span>}
        {mode === 'play' && <span>Play</span>}
        {mode === 'spin' && <span>Spin</span>}
      </motion.div>
    </>
  )
}

/* Pulls the child toward the pointer while hovered */
export function Magnetic({ children, strength = 0.35 }) {
  const ref = useRef(null)
  const x = useSpring(0, { stiffness: 200, damping: 15 }), y = useSpring(0, { stiffness: 200, damping: 15 })
  return (
    <motion.span ref={ref} style={{ x, y, display: 'inline-flex' }}
      onPointerMove={(e) => {
        if (!fine) return
        const r = ref.current.getBoundingClientRect()
        x.set((e.clientX - r.left - r.width / 2) * strength)
        y.set((e.clientY - r.top - r.height / 2) * strength)
      }}
      onPointerLeave={() => { x.set(0); y.set(0) }}>
      {children}
    </motion.span>
  )
}

/* 3D tilt toward the pointer */
export function Tilt({ children, className = '', max = 8, ...rest }) {
  const ref = useRef(null)
  const rx = useSpring(0, { stiffness: 180, damping: 18 }), ry = useSpring(0, { stiffness: 180, damping: 18 })
  return (
    <motion.div ref={ref} className={className} style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      onPointerMove={(e) => {
        if (!fine) return
        const r = ref.current.getBoundingClientRect()
        ry.set(((e.clientX - r.left) / r.width - .5) * max * 2)
        rx.set(-((e.clientY - r.top) / r.height - .5) * max * 2)
      }}
      onPointerLeave={() => { rx.set(0); ry.set(0) }} {...rest}>
      {children}
    </motion.div>
  )
}

export function Reveal({ children, delay = 0, y = 28, className = '', as = 'div' }) {
  const M = motion[as]
  return (
    <M className={className} initial={{ opacity: 0, y, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: .9, delay, ease: [.22, 1, .36, 1] }}>
      {children}
    </M>
  )
}

/* Splits a heading into words that rise in one after another */
export function SplitText({ text, className = '', delay = 0 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const words = text.split(' ')
  return (
    <span ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i}>
          <span className="split-w" aria-hidden="true">
            <motion.span style={{ display: 'inline-block' }} initial={{ y: '110%', rotate: 4 }}
              animate={inView ? { y: '0%', rotate: 0 } : { y: '110%', rotate: 4 }}
              transition={{ duration: 1, delay: delay + i * .06, ease: [.22, 1, .36, 1] }}>
              {w}
            </motion.span>
          </span>{i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  )
}

export function Counter({ to, suffix = '', duration = 1.6 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, to, { duration, ease: [.22, 1, .36, 1], onUpdate: (n) => setV(Math.round(n)) })
    return () => c.stop()
  }, [inView, to])
  return <span ref={ref}>{v}{suffix}</span>
}

export function ScrollBar() {
  const { scrollYProgress } = useScroll()
  const s = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  return <motion.div className="scrollbar" style={{ scaleX: s }} />
}

/* Soft light blobs that drift with the pointer */
export function Aurora() {
  const x = useMotionValue(0), y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 30, damping: 20 }), sy = useSpring(y, { stiffness: 30, damping: 20 })
  const x2 = useTransform(sx, v => -v * .6), y2 = useTransform(sy, v => -v * .6)
  useEffect(() => {
    const m = (e) => { x.set((e.clientX / innerWidth - .5) * 120); y.set((e.clientY / innerHeight - .5) * 90) }
    window.addEventListener('pointermove', m, { passive: true })
    return () => window.removeEventListener('pointermove', m)
  }, [])
  return (
    <div className="aurora" aria-hidden="true">
      <motion.i className="a1" style={{ x: sx, y: sy }} />
      <motion.i className="a2" style={{ x: x2, y: y2 }} />
      <i className="a3" />
    </div>
  )
}
