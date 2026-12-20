import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

// A single white sphere. Grows over links/buttons, grows more over media, squashes on click.
export default function Cursor() {
  const [on] = useState(() => typeof window !== 'undefined' && matchMedia('(hover:hover) and (pointer:fine)').matches)
  const x = useMotionValue(-100), y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 900, damping: 60, mass: 0.35 })
  const sy = useSpring(y, { stiffness: 900, damping: 60, mass: 0.35 })
  const [mode, setMode] = useState('')
  const [down, setDown] = useState(false)
  const [hidden, setHidden] = useState(true)

  useEffect(() => {
    if (!on) return
    document.documentElement.classList.add('has-cursor')
    const move = (e) => {
      x.set(e.clientX); y.set(e.clientY); setHidden(false)
      const t = e.target
      const m = t.closest?.('[data-cursor="media"]') ? 'media' : t.closest?.('a,button,input,select,textarea,[role="button"],label') ? 'link' : ''
      setMode((p) => (p === m ? p : m))
    }
    const dn = () => setDown(true), up = () => setDown(false)
    const leave = () => setHidden(true)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', dn)
    window.addEventListener('pointerup', up)
    document.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', dn)
      window.removeEventListener('pointerup', up)
      document.removeEventListener('pointerleave', leave)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [on])

  if (!on) return null
  const scale = (mode === 'media' ? 5.2 : mode === 'link' ? 3 : 1) * (down ? 0.72 : 1)
  return (
    <motion.div
      className="cursor"
      style={{ x: sx, y: sy }}
      animate={{ scale, opacity: hidden ? 0 : 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28, mass: 0.6 }}
    />
  )
}
