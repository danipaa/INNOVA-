import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Lenis from 'lenis'
import './index.css'
import './components.css'
import App from './App.jsx'

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
if (!reduce) {
  const lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true })
  window.__lenis = lenis
  const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf) }
  requestAnimationFrame(raf)
}

// glass spotlight: every .glass card tracks the pointer
window.addEventListener('pointermove', (e) => {
  const el = e.target.closest && e.target.closest('.glass')
  if (!el) return
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', e.clientX - r.left + 'px')
  el.style.setProperty('--my', e.clientY - r.top + 'px')
}, { passive: true })

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
