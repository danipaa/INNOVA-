import { useEffect, useRef, useState } from 'react'
import { motion, Reorder, AnimatePresence, useDragControls } from 'framer-motion'
import { makeGh, prepImage, prepVideo, filesToB64, niceName } from './github.js'
import { overall } from '../lib.js'
import './admin.css'

const KEY = 'innova-admin'
const today = () => new Date().toLocaleDateString('en-CA')
const DEFAULT = { token: '', repo: 'danipaa/INNOVA-', branch: 'main' }

function Login({ onIn }) {
  const [cfg, setCfg] = useState(() => ({ ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) || '{}') }))
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const go = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true)
    try {
      const gh = makeGh(cfg)
      const content = await gh.readContent()
      localStorage.setItem(KEY, JSON.stringify(cfg))
      onIn(cfg, content)
    } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  return (
    <div className="ad-login">
      <form onSubmit={go} className="ad-card">
        <div className="ad-brand"><i /> Site admin</div>
        <h1>Edit the progress site</h1>
        <label>GitHub token<input type="password" value={cfg.token} onChange={(e) => setCfg({ ...cfg, token: e.target.value })} placeholder="github_pat_…" autoComplete="off" required /></label>
        <div className="ad-two">
          <label>Repo<input value={cfg.repo} onChange={(e) => setCfg({ ...cfg, repo: e.target.value })} /></label>
          <label>Branch<input value={cfg.branch} onChange={(e) => setCfg({ ...cfg, branch: e.target.value })} /></label>
        </div>
        {err && <p className="ad-err">{err}</p>}
        <button className="ad-btn" disabled={busy}>{busy ? 'Connecting…' : 'Connect'}</button>
        <details className="ad-help">
          <summary>How to get a token (one time)</summary>
          <ol>
            <li>Open github.com → Settings → Developer settings → Fine-grained tokens → Generate new token.</li>
            <li>Repository access: Only select repositories → <b>INNOVA-</b>.</li>
            <li>Permissions → Contents: <b>Read and write</b>. Generate and paste it here.</li>
          </ol>
          <p>The token stays in this browser only.</p>
        </details>
      </form>
    </div>
  )
}

function Thumb({ src, poster, video, prev }) {
  const s = prev(video ? poster : src)
  return <div className="ad-thumb">{s ? <img src={s} alt="" /> : <span>no preview</span>}{video && <em>▶</em>}</div>
}

function Uploader({ accept, label, onFiles, extra }) {
  const ref = useRef(null)
  const [drag, setDrag] = useState(false)
  return (
    <div
      className={'ad-drop' + (drag ? ' on' : '')}
      onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); onFiles([...e.dataTransfer.files]) }}
      onClick={() => ref.current.click()}
    >
      <input ref={ref} type="file" multiple accept={accept} hidden onChange={(e) => { onFiles([...e.target.files]); e.target.value = '' }} />
      <b>+ {label}</b><span>Drop files here or click to choose</span>
      {extra && <div onClick={(e) => e.stopPropagation()}>{extra}</div>}
    </div>
  )
}

function Row({ it, items, setItems, render, i }) {
  const ctl = useDragControls()
  return (
    <Reorder.Item value={it} dragListener={false} dragControls={ctl} className="ad-item" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <span className="ad-grip" title="Drag to reorder" onPointerDown={(e) => ctl.start(e)}>⋮⋮</span>
      {render(it, (patch) => setItems(items.map((x) => (x === it ? { ...x, ...patch } : x))), i)}
      <button className="ad-x" title="Remove from the site" onClick={() => setItems(items.filter((x) => x !== it))}>✕</button>
    </Reorder.Item>
  )
}

function List({ items, setItems, render, k = (x) => x.src }) {
  if (!items.length) return <p className="ad-empty">Nothing here yet.</p>
  return (
    <Reorder.Group axis="y" values={items} onReorder={setItems} className="ad-list">
      {items.map((it, i) => <Row key={k(it)} it={it} items={items} setItems={setItems} render={render} i={i} />)}
    </Reorder.Group>
  )
}

export default function Admin() {
  const [cfg, setCfg] = useState(null)
  const [c, setC] = useState(null)
  const [base, setBase] = useState('')
  const [tab, setTab] = useState('latest')
  const [pending, setPending] = useState({}) // repo path -> blob
  const [previews, setPreviews] = useState({}) // site src -> object url
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [alsoGallery, setAlso] = useState(true)
  const [tagFor, setTagFor] = useState('Tower and city')

  useEffect(() => { document.title = 'Admin · Innova progress site' }, [])
  const prev = (src) => (src ? previews[src] || src : '')
  const dirty = c && (JSON.stringify(c) !== base || Object.keys(pending).length > 0)
  useEffect(() => {
    const f = (e) => { if (dirty) { e.preventDefault(); e.returnValue = '' } }
    addEventListener('beforeunload', f); return () => removeEventListener('beforeunload', f)
  }, [dirty])

  if (!cfg) return <Login onIn={(cf, content) => { setCfg(cf); setC(content); setBase(JSON.stringify(content)) }} />

  const set = (patch) => setC((x) => ({ ...x, ...patch }))
  const tags = [...new Set(['Room', 'Couple', 'Products', 'Tower and city', ...c.gallery.map((g) => g.tag)])]

  const ingest = async (files, kinds) => {
    const out = []
    setBusy(true)
    try {
      for (const f of files) {
        const isVid = f.type.startsWith('video/')
        if (isVid && !kinds.includes('video')) continue
        if (!isVid && !f.type.startsWith('image/')) continue
        if (!isVid && !kinds.includes('image')) continue
        if (isVid && f.size > 95e6) { alert(`${f.name} is ${(f.size / 1e6).toFixed(0)} MB. GitHub takes up to 95 MB per file. Export it smaller (1080p H.264) and try again.`); continue }
        setStatus(`Preparing ${f.name}…`)
        const r = isVid ? await prepVideo(f) : await prepImage(f)
        const pv = {}; const pd = {}
        r.files.forEach((x) => { pd[x.path] = x.blob })
        pv[r.src] = URL.createObjectURL(isVid ? f : r.blob)
        if (r.poster) pv[r.poster] = URL.createObjectURL(r.posterBlob)
        setPending((p) => ({ ...p, ...pd })); setPreviews((p) => ({ ...p, ...pv }))
        out.push({ ...r, name: niceName(f.name), video: isVid })
      }
    } catch (e) { alert(e.message) } finally { setBusy(false); setStatus('') }
    return out
  }

  const addLatest = async (files) => {
    const got = await ingest(files, ['image', 'video'])
    if (!got.length) return
    const media = got.map((r) => (r.video
      ? { type: 'video', src: r.src, poster: r.poster, caption: r.name, w: r.w, h: r.h }
      : { type: 'image', src: r.src, caption: r.name, w: r.w, h: r.h }))
    setC((x) => {
      const n = { ...x, latest: { ...x.latest, media: [...x.latest.media, ...media] } }
      if (alsoGallery) {
        const d = x.latest.date || today()
        n.gallery = [...got.filter((r) => !r.video).map((r) => ({ src: r.src, title: r.name, tag: tagFor, date: d, w: r.w, h: r.h })), ...x.gallery]
        n.videos = [...got.filter((r) => r.video).map((r) => ({ src: r.src, poster: r.poster, title: r.name, date: d, w: r.w, h: r.h })), ...x.videos]
      }
      return n
    })
  }
  const addGallery = async (files) => {
    const got = await ingest(files, ['image'])
    setC((x) => ({ ...x, gallery: [...got.map((r) => ({ src: r.src, title: r.name, tag: tagFor, date: today(), w: r.w, h: r.h })), ...x.gallery] }))
  }
  const addVideos = async (files) => {
    const got = await ingest(files, ['video'])
    setC((x) => ({ ...x, videos: [...got.map((r) => ({ src: r.src, poster: r.poster, title: r.name, date: today(), w: r.w, h: r.h })), ...x.videos] }))
  }

  const addModels = async (files) => {
    const out = []
    for (const f of files) {
      if (!/\.glb$/i.test(f.name)) continue
      if (f.size > 95e6) { alert(`${f.name} is too big for GitHub (95 MB max).`); continue }
      if (f.size > 25e6 && !confirm(`${f.name} is ${(f.size / 1e6).toFixed(0)} MB, so it will load slowly. Add it anyway?`)) continue
      const name = `${today()}-${f.name.toLowerCase().replace(/\.glb$/, '').replace(/[^a-z0-9]+/g, '-')}.glb`
      setPending((p) => ({ ...p, ['public/media/models/' + name]: f }))
      out.push({ src: '/media/models/' + name, title: niceName(f.name), group: 'Products' })
    }
    setC((x) => ({ ...x, models: [...(x.models || []), ...out] }))
  }

  const newUpdate = () => {
    if (!confirm('Start a new update? The current one is replaced at the top of the site. Its renders stay in Renders and Videos.')) return
    set({ latest: { date: today(), title: 'New update', text: '', status: 'working', statusLabel: '', media: [] } })
  }

  const publish = async () => {
    setBusy(true)
    try {
      const used = new Set(JSON.stringify(c).match(/\/media\/(uploads|models)\/[^"]+/g) || [])
      const files = Object.entries(pending).filter(([p]) => used.has(p.replace(/^public/, ''))).map(([path, blob]) => ({ path, blob }))
      setStatus('Encoding files…')
      const b64 = await filesToB64(files)
      const content = { ...c, project: { ...c.project, lastUpdated: today() } }
      await makeGh(cfg).publish(content, b64, `Site update ${today()}: ${content.latest.title}`, setStatus)
      setC(content); setBase(JSON.stringify(content)); setPending({})
      setStatus('Published. The live site updates in about a minute.')
    } catch (e) { setStatus('Could not publish: ' + e.message) } finally { setBusy(false) }
  }

  const pct = overall(c.phases)
  const tabsList = [['models', '3D preview'], ['latest', 'Latest update'], ['renders', 'Renders'], ['videos', 'Videos'], ['progress', 'Progress'], ['dates', 'Dates']]

  return (
    <div className="ad">
      <header className="ad-top">
        <div className="ad-brand"><i /> Admin</div>
        <nav className="ad-tabs">
          {tabsList.map(([id, l]) => (
            <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
              {tab === id && <motion.span layoutId="tabpill" className="ad-pill" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
              <span>{l}</span>
            </button>
          ))}
        </nav>
        <div className="ad-actions">
          <a href="/" target="_blank" rel="noreferrer">View site ↗</a>
          <button className="ad-btn" disabled={!dirty || busy} onClick={publish}>{busy ? 'Working…' : dirty ? 'Publish changes' : 'All saved'}</button>
        </div>
      </header>
      <AnimatePresence>{status && <motion.div className="ad-status" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{status}<button onClick={() => setStatus('')}>✕</button></motion.div>}</AnimatePresence>

      <main className="ad-main">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            {tab === 'latest' && (
              <>
                <div className="ad-head"><h2>Latest update</h2><button className="ad-ghost" onClick={newUpdate}>Start a new update</button></div>
                <div className="ad-grid">
                  <label>Title<input value={c.latest.title} onChange={(e) => set({ latest: { ...c.latest, title: e.target.value } })} /></label>
                  <label>Date<input type="date" value={c.latest.date} onChange={(e) => set({ latest: { ...c.latest, date: e.target.value } })} /></label>
                  <label>Revision name<input value={c.latest.statusLabel || ''} onChange={(e) => set({ latest: { ...c.latest, statusLabel: e.target.value } })} placeholder="Revision 03" /></label>
                  <div className="ad-statusbox"><span>Status shown on the site</span>
                    <div className="ad-seg big">
                      {[['working', 'Working on it'], ['done', 'Done · for review'], ['approved', 'Approved']].map(([s, l]) => (
                        <button key={s} className={(c.latest.status || 'working') === s ? 'on ' + s : ''} onClick={() => set({ latest: { ...c.latest, status: s } })}>{l}</button>
                      ))}
                    </div>
                  </div>
                  <label className="wide">One line (optional)<input value={c.latest.text} onChange={(e) => set({ latest: { ...c.latest, text: e.target.value } })} /></label>
                </div>
                <Uploader accept="image/*,video/mp4,video/webm,video/quicktime" label="Add images or videos" onFiles={addLatest}
                  extra={<span className="ad-inline"><label className="ad-check"><input type="checkbox" checked={alsoGallery} onChange={(e) => setAlso(e.target.checked)} /> Also add to Renders / Videos as</label>
                    <select value={tagFor} onChange={(e) => setTagFor(e.target.value)}>{tags.map((t) => <option key={t}>{t}</option>)}</select></span>} />
                <List items={c.latest.media} setItems={(m) => set({ latest: { ...c.latest, media: m } })} render={(m, up) => (
                  <>
                    <Thumb src={m.src} poster={m.poster} video={m.type === 'video'} prev={prev} />
                    <input className="grow" value={m.caption} onChange={(e) => up({ caption: e.target.value })} placeholder="Caption" />
                    <span className="ad-meta">{m.type} · {m.w}×{m.h}</span>
                  </>
                )} />
              </>
            )}

            {tab === 'models' && (
              <>
                <div className="ad-head"><h2>3D preview</h2><span className="ad-meta">.glb files, ideally under 15 MB · group = filter tab</span></div>
                <Uploader accept=".glb,model/gltf-binary" label="Add 3D models (.glb)" onFiles={addModels} />
                <datalist id="mgroups">{[...new Set((c.models || []).map((m) => m.group))].map((g) => <option key={g} value={g} />)}</datalist>
                <List items={c.models || []} setItems={(m) => set({ models: m })} render={(m, up) => (
                  <>
                    <div className="ad-thumb"><span>3D</span></div>
                    <input className="grow" value={m.title} onChange={(e) => up({ title: e.target.value })} />
                    <input className="tag" list="mgroups" value={m.group} onChange={(e) => up({ group: e.target.value })} />
                  </>
                )} />
              </>
            )}

            {tab === 'renders' && (
              <>
                <div className="ad-head"><h2>Renders</h2><span className="ad-meta">{c.gallery.length} images · wide panoramas show full width</span></div>
                <Uploader accept="image/*" label="Add renders" onFiles={addGallery}
                  extra={<span className="ad-inline">Section <select value={tagFor} onChange={(e) => setTagFor(e.target.value)}>{tags.map((t) => <option key={t}>{t}</option>)}</select></span>} />
                <datalist id="tags">{tags.map((t) => <option key={t} value={t} />)}</datalist>
                <List items={c.gallery} setItems={(g) => set({ gallery: g })} render={(g, up) => (
                  <>
                    <Thumb src={g.src} prev={prev} />
                    <input className="grow" value={g.title} onChange={(e) => up({ title: e.target.value })} placeholder="Title" />
                    <input className="tag" list="tags" value={g.tag} onChange={(e) => up({ tag: e.target.value })} />
                    <input type="date" value={g.date} onChange={(e) => up({ date: e.target.value })} />
                  </>
                )} />
              </>
            )}

            {tab === 'videos' && (
              <>
                <div className="ad-head"><h2>Videos</h2><span className="ad-meta">MP4 (H.264), under 95 MB each</span></div>
                <Uploader accept="video/mp4,video/webm,video/quicktime" label="Add videos" onFiles={addVideos} />
                <List items={c.videos} setItems={(v) => set({ videos: v })} render={(v, up) => (
                  <>
                    <Thumb src={v.src} poster={v.poster} video prev={prev} />
                    <input className="grow" value={v.title} onChange={(e) => up({ title: e.target.value })} placeholder="Title" />
                    <input type="date" value={v.date} onChange={(e) => up({ date: e.target.value })} />
                  </>
                )} />
              </>
            )}

            {tab === 'progress' && (
              <>
                <div className="ad-head"><h2>Progress <span className="ad-big">{pct}%</span></h2>
                  <button className="ad-ghost" onClick={() => set({ phases: [...c.phases, { id: 'p' + Date.now(), title: 'New step', date: today(), status: 'next', weight: 10 }] })}>Add a step</button></div>
                <label className="ad-note">Written update (shown above the progress list)<textarea rows="3" value={c.progressNote || ''} onChange={(e) => set({ progressNote: e.target.value })} /></label>
                <List items={c.phases} k={(p) => p.id} setItems={(p) => set({ phases: p })} render={(p, up) => (
                  <>
                    <div className="grow ad-stack"><input value={p.title} onChange={(e) => up({ title: e.target.value })} /><input className="small" value={p.note || ''} onChange={(e) => up({ note: e.target.value })} placeholder="Short note (optional)" /></div>
                    <input type="date" value={p.date} onChange={(e) => up({ date: e.target.value })} />
                    <div className="ad-seg">
                      {[['done', 'Done'], ['active', 'In progress'], ['next', 'Next']].map(([s, l]) => (
                        <button key={s} className={p.status === s ? 'on' : ''} onClick={() => up({ status: s, progress: s === 'active' ? p.progress ?? 0 : undefined })}>{l}</button>
                      ))}
                    </div>
                    {p.status === 'active' && <label className="ad-range"><input type="range" min="0" max="100" step="5" value={p.progress || 0} onChange={(e) => up({ progress: +e.target.value })} />{p.progress || 0}%</label>}
                    <label className="ad-weight" title="How big this step is compared to the others">size<input type="number" min="1" max="50" value={p.weight} onChange={(e) => up({ weight: Math.max(1, +e.target.value || 1) })} /></label>
                  </>
                )} />
              </>
            )}

            {tab === 'dates' && (
              <>
                <div className="ad-head"><h2>Dates</h2></div>
                <div className="ad-grid">
                  <label>First animation draft<input type="date" value={c.project.milestones.firstDraft} onChange={(e) => set({ project: { ...c.project, milestones: { ...c.project.milestones, firstDraft: e.target.value } } })} /></label>
                  <label>Final video<input type="date" value={c.project.milestones.finalVideo} onChange={(e) => set({ project: { ...c.project, milestones: { ...c.project.milestones, finalVideo: e.target.value } } })} /></label>
                  <label>Expo opens<input type="date" value={c.project.milestones.expo} onChange={(e) => set({ project: { ...c.project, milestones: { ...c.project.milestones, expo: e.target.value } } })} /></label>
                </div>
                <p className="ad-meta" style={{ marginTop: 18 }}>"Updated" on the site is set to today each time you publish.</p>
                <div className="ad-head" style={{ marginTop: 40 }}><h2>Footer</h2></div>
                <div className="ad-grid">
                  <label className="wide">Thank-you line<input value={c.footer?.title || ''} onChange={(e) => set({ footer: { ...c.footer, title: e.target.value } })} /></label>
                  <label className="wide">Note<textarea rows="3" value={c.footer?.note || ''} onChange={(e) => set({ footer: { ...c.footer, note: e.target.value } })} /></label>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
        <p className="ad-foot">Removing an item hides it from the site. The file itself stays in the repo.</p>
      </main>
    </div>
  )
}
