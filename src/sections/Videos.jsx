import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { videos, upcomingVideos, pano, project } from '../data/project'
import { fmt, daysUntil } from '../lib'
import { Reveal, Tilt } from '../components/ui'
import { BlurText, ShinyText } from '../components/bits'

function VideoCard({ v }) {
  const ref = useRef(null)
  const [playing, setPlaying] = useState(false)
  const toggle = () => {
    const el = ref.current
    if (el.paused) { el.play(); setPlaying(true) } else { el.pause(); setPlaying(false) }
  }
  return (
    <Tilt max={4} className="glass vcard">
      <div className="vwrap" data-cursor="play" onClick={toggle}>
        <video ref={ref} src={v.src} poster={v.poster} playsInline loop muted preload="metadata" onEnded={() => setPlaying(false)} />
        <motion.span className="vplay" animate={{ scale: playing ? 0 : 1, opacity: playing ? 0 : 1 }}>▶</motion.span>
        <span className="vkind">{v.kind}</span>
      </div>
      <div className="vmeta"><b>{v.title}</b><span>{v.note} · {fmt(v.date)}</span></div>
    </Tilt>
  )
}

/* Drag-to-look 360° viewer. Loads three.js only when a panorama exists. */
function Pano({ src, type }) {
  const host = useRef(null)
  useEffect(() => {
    if (!src) return
    let stop = false, cleanup = () => {}
    import('three').then((T) => {
      if (stop) return
      const el = host.current
      const scene = new T.Scene()
      const cam = new T.PerspectiveCamera(75, el.clientWidth / el.clientHeight, .1, 100)
      const ren = new T.WebGLRenderer({ antialias: true })
      ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.setSize(el.clientWidth, el.clientHeight)
      el.appendChild(ren.domElement)
      let tex
      if (type === 'video') {
        const vid = document.createElement('video'); vid.src = src; vid.loop = true; vid.muted = true; vid.playsInline = true; vid.crossOrigin = 'anonymous'; vid.play()
        tex = new T.VideoTexture(vid)
      } else tex = new T.TextureLoader().load(src)
      tex.colorSpace = T.SRGBColorSpace
      const geo = new T.SphereGeometry(50, 64, 40); geo.scale(-1, 1, 1)
      scene.add(new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex })))
      let lon = 0, lat = 0, down = null
      const pd = (e) => { down = { x: e.clientX, y: e.clientY, lon, lat } }
      const pm = (e) => { if (!down) return; lon = down.lon - (e.clientX - down.x) * .15; lat = Math.max(-80, Math.min(80, down.lat + (e.clientY - down.y) * .15)) }
      const pu = () => { down = null }
      el.addEventListener('pointerdown', pd); window.addEventListener('pointermove', pm); window.addEventListener('pointerup', pu)
      let raf
      const loop = () => {
        if (!down) lon += .03
        const phi = T.MathUtils.degToRad(90 - lat), th = T.MathUtils.degToRad(lon)
        cam.lookAt(Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th))
        ren.render(scene, cam); raf = requestAnimationFrame(loop)
      }
      loop()
      const ro = new ResizeObserver(() => { cam.aspect = el.clientWidth / el.clientHeight; cam.updateProjectionMatrix(); ren.setSize(el.clientWidth, el.clientHeight) })
      ro.observe(el)
      cleanup = () => { cancelAnimationFrame(raf); ro.disconnect(); ren.dispose(); el.innerHTML = ''; window.removeEventListener('pointermove', pm); window.removeEventListener('pointerup', pu) }
    })
    return () => { stop = true; cleanup() }
  }, [src, type])
  return <div className="pano" ref={host} data-cursor="drag" />
}

export default function Videos() {
  return (
    <section id="videos" className="section">
      <div className="wrap">
        <Reveal><span className="kicker"><ShinyText>Videos and previews</ShinyText></span></Reveal>
        <h2 className="h2"><BlurText text="Motion," /> <em><BlurText text="as it comes together." delay={.15} /></em></h2>
        <Reveal delay={.1}><p className="lede">Animation previews, sample clips and drafts appear here as soon as they are rendered.</p></Reveal>

        <div className="vgrid">
          {videos.map(v => <Reveal key={v.src}><VideoCard v={v} /></Reveal>)}
          {upcomingVideos.map((u, i) => {
            const date = project.milestones[u.when]
            return (
              <Reveal key={u.title} delay={.08 * (i + 1)}>
                <div className="glass vcard soon">
                  <div className="vwrap soonbox"><div className="soon-in"><span className="kicker"><ShinyText>Coming</ShinyText></span><b>{fmt(date)}</b><small>{Math.max(0, daysUntil(date))} days</small></div></div>
                  <div className="vmeta"><b>{u.title}</b><span>Will play right here when it is ready</span></div>
                </div>
              </Reveal>
            )
          })}
        </div>

        <Reveal className="glass panocard">
          <div className="panohead">
            <div><span className="kicker"><ShinyText>360° view</ShinyText></span><h3>{pano.title}</h3></div>
            <span className="hint">{pano.src ? 'Drag to look around' : 'Arrives with the animation draft'}</span>
          </div>
          {pano.src ? <Pano src={pano.src} type={pano.type} /> : (
            <div className="pano empty"><img src="/media/img/room-rev3.webp" alt="" /><span>360° walkthrough of the apartment, coming with the first draft</span></div>
          )}
        </Reveal>
      </div>
    </section>
  )
}
