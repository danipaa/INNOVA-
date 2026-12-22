import { useEffect, useRef, useState } from 'react'
import { motion, animate, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion'

export const ease = [0.22, 1, 0.36, 1]
export const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-8% 0px' },
  transition: { duration: 0.9, ease, delay },
})

export function Ring() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff4de" /><stop offset="1" stopColor="#c9a66b" /></linearGradient></defs>
      <circle cx="32" cy="32" r="26" fill="none" stroke="url(#rg)" strokeWidth="3.2" />
      <path d="M24.5 19.5h7.5a12.5 12.5 0 0 1 0 25h-7.5z" fill="none" stroke="url(#rg)" strokeWidth="3.6" strokeLinejoin="round" />
    </svg>
  )
}

/* "Plain words *accent words*" -> words that rise out of a soft blur, accent in the serif italic */
export function Title({ as = 'h2', text = '', className = '', delay = 0 }) {
  const Tag = motion[as]
  const words = []
  text.split('*').forEach((part, k) => part.split(' ').filter(Boolean).forEach((w) => words.push({ w, em: k % 2 === 1 })))
  return (
    <Tag className={className} initial="off" whileInView="on" viewport={{ once: true, margin: '-6% 0px' }} transition={{ staggerChildren: 0.06, delayChildren: delay }} aria-label={text.replace(/\*/g, '')}>
      {words.map((x, k) => (
        <span key={k} aria-hidden="true">
          <motion.span className={'w' + (x.em ? ' em' : '')}
            variants={{ off: { opacity: 0, y: '0.5em', filter: 'blur(10px)' }, on: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.9, ease } } }}>
            {x.w}
          </motion.span>{' '}
        </span>
      ))}
    </Tag>
  )
}

export function Counter({ to }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-10% 0px' })
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, to, { duration: 1.5, ease, onUpdate: (v) => setN(Math.round(v)) })
    return () => c.stop()
  }, [inView, to])
  return <span ref={ref}>{n}</span>
}

/* button that leans toward the pointer */
export function Magnetic({ children, className = '', ...p }) {
  const x = useSpring(0, { stiffness: 260, damping: 18 }), y = useSpring(0, { stiffness: 260, damping: 18 })
  const Tag = p.href ? motion.a : motion.button
  return (
    <Tag className={'btn ' + className} style={{ x, y }} whileTap={{ scale: 0.96 }}
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * 0.22); y.set((e.clientY - r.top - r.height / 2) * 0.32) }}
      onPointerLeave={() => { x.set(0); y.set(0) }} {...p}>
      <span className="shine" aria-hidden="true" />{children}
    </Tag>
  )
}

/* glass card with a light that follows the pointer along its edge */
export function Card({ className = '', children, ...p }) {
  return (
    <motion.div className={'card ' + className} {...p}
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', e.clientX - r.left + 'px'); e.currentTarget.style.setProperty('--my', e.clientY - r.top + 'px') }}>
      {children}
    </motion.div>
  )
}

/* 3D tilt that follows the pointer, plus a moving glare */
export function useTilt(max = 7) {
  const px = useMotionValue(0), py = useMotionValue(0)
  const o = { stiffness: 130, damping: 18, mass: 0.6 }
  const sx = useSpring(px, o), sy = useSpring(py, o)
  const rotateY = useTransform(sx, [-0.5, 0.5], [-max, max])
  const rotateX = useTransform(sy, [-0.5, 0.5], [max * 1.5, -max * 1.5])
  const glareX = useTransform(sx, [-0.5, 0.5], ['-60%', '60%'])
  return {
    rotateX, rotateY, glareX, sx, sy,
    bind: {
      onPointerMove: (e) => {
        if (e.pointerType === 'touch') return
        const r = e.currentTarget.getBoundingClientRect()
        px.set(Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5)))
        py.set(Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5)))
      },
      onPointerLeave: () => { px.set(0); py.set(0) },
    },
  }
}

export const Check = () => <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><motion.path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.35 }} /></svg>
