import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring, AnimatePresence } from 'framer-motion'

// One cream sphere, rendered at its largest size and scaled down, so it stays sharp at every size.
// Small dot by default, grows over buttons, becomes a labelled disc (VIEW / PLAY / DRAG) over media.
export default function Cursor() {
  const [on] = useState(() => typeof window !== 'undefined' && matchMedia('(hover:hover) and (pointer:fine)').matches)
  const x = useMotionValue(-200), y = useMotionValue(-200)
  const sx = useSpring(x, { stiffness: 1100, damping: 70, mass: 0.3 })
  const sy = useSpring(y, { stiffness: 1100, damping: 70, mass: 0.3 })
  const [mode, setMode] = useState({ m: '', label: '' })
  const [down, setDown] = useState(false)
  const [hidden, setHidden] = useState(true)

  useEffect(() => {
    if (!on) return
    document.documentElement.classList.add('has-cursor')
    let lx = -1, ly = -1
    const pick = (t) => {
      const media = t.closest?.('[data-cursor]')
      const m = media ? 'media' : t.closest?.('a,button,input,select,textarea,label,[role="button"]') ? 'link' : ''
      const label = media?.dataset.cursor || ''
      setMode((p) => (p.m === m && p.label === label ? p : { m, label }))
    }
    const move = (e) => { lx = e.clientX; ly = e.clientY; x.set(lx); y.set(ly); setHidden(false); pick(e.target) }
    const scroll = () => { if (lx >= 0) { const t = document.elementFromPoint(lx, ly); if (t) pick(t) } }
    addEventListener('scroll', scroll, { passive: true })
    addEventListener('cursor-refresh', scroll)
    const dn = () => setDown(true), up = () => setDown(false)
    const leave = () => setHidden(true)
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerdown', dn)
    addEventListener('pointerup', up)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      removeEventListener('pointermove', move)
      removeEventListener('scroll', scroll)
      removeEventListener('cursor-refresh', scroll)
      removeEventListener('pointerdown', dn)
      removeEventListener('pointerup', up)
      document.documentElement.removeEventListener('pointerleave', leave)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [on])

  if (!on) return null
  const base = mode.m === 'media' ? 1 : mode.m === "link" ? 0.46 : 0.13
  return (
    <motion.div
      className={"cursor" + (mode.m === "media" ? "" : " blend")}
      style={{ x: sx, y: sy }}
      animate={{ scale: base * (down ? 0.82 : 1), opacity: hidden ? 0 : mode.m === 'link' ? 0.9 : 1 }}
      transition={{ type: 'spring', stiffness: 380, damping: 26, mass: 0.5 }}
    >
      <AnimatePresence>
        {mode.m === 'media' && mode.label && (
          <motion.span key={mode.label} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.25 }}>
            {mode.label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
