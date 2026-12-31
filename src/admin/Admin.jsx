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

function Swap({ onFiles, accept = 'image/*', label = 'Replace image' }) {
  const ref = useRef(null)
  return <><button type="button" className="ad-ghost" onClick={() => ref.current.click()}>{label}</button><input ref={ref} type="file" hidden accept={accept} onChange={(e) => { onFiles([...e.target.files]); e.target.value = '' }} /></>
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
  const [tab, setTab] = useState('animation')
  const [pending, setPending] = useState({}) // repo path -> blob
  const [previews, setPreviews] = useState({}) // site src -> object url
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { document.title = 'Admin · Innova progress site' }, [])
  const prev = (src) => (src ? previews[src] || src : '')
  const dirty = c && (JSON.stringify(c) !== base || Object.keys(pending).length > 0)
  useEffect(() => {
    const f = (e) => { if (dirty) { e.preventDefault(); e.returnValue = '' } }
    addEventListener('beforeunload', f); return () => removeEventListener('beforeunload', f)
  }, [dirty])

  if (!cfg) return <Login onIn={(cf, content) => { setCfg(cf); setC(content); setBase(JSON.stringify(content)) }} />

  const set = (patch) => setC((x) => ({ ...x, ...patch }))
  const sub = (key, patch) => setC((x) => ({ ...x, [key]: { ...x[key], ...patch } }))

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
        const r = isVid ? await prepVideo(f) : await prepImage(f, 3600)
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

  const addPicks = async (files) => {
    const got = await ingest(files, ['image', 'video'])
    setC((x) => ({ ...x, picks: { ...x.picks, items: [...got.map((r) => ({ src: r.src, poster: r.poster, title: r.name, w: r.w, h: r.h })), ...x.picks.items] } }))
  }
  const addFrames = async (files) => {
    const got = await ingest(files, ['image'])
    setC((x) => ({ ...x, frames: { ...x.frames, items: [...x.frames.items, ...got.map((r) => ({ src: r.src, title: r.name, note: '', focus: 50 }))] } }))
  }
  const setAnimation = async (files) => {
    const [r] = await ingest(files.slice(0, 1), ['video'])
    if (r) sub('animation', { src: r.src, small: '', poster: r.poster })
  }
  // swap one image in a list and keep its title, note and place
  const swap = (key, i, field = 'src') => async (files) => {
    const [r] = await ingest(files.slice(0, 1), key === 'picks' ? ['image', 'video'] : ['image'])
    if (!r) return
    setC((x) => ({ ...x, [key]: { ...x[key], items: x[key].items.map((y, k) => {
      if (k !== i) return y
      if (key === 'couple') return { ...y, [field]: r.src }
      const n = { ...y, src: r.src }
      if (key === 'frames') delete n.full
      if (key === 'picks') { n.w = r.w; n.h = r.h; if (r.poster) n.poster = r.poster; else delete n.poster }
      return n
    }) } }))
  }
  const setPoster = async (files) => { const [r] = await ingest(files.slice(0, 1), ['image']); if (r) sub('animation', { poster: r.src }) }
  const setRender = (key) => async (files) => {
    const [r] = await ingest(files.slice(0, 1), ['image'])
    if (r) sub('render', { [key]: r.src })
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

  const publish = async () => {
    setBusy(true)
    try {
      const used = new Set(JSON.stringify(c).match(/\/media\/(uploads|models)\/[^"]+/g) || [])
      const files = Object.entries(pending).filter(([p]) => used.has(p.replace(/^public/, ''))).map(([path, blob]) => ({ path, blob }))
      setStatus('Encoding files…')
      const b64 = await filesToB64(files)
      const content = { ...c, project: { ...c.project, lastUpdated: today() } }
      await makeGh(cfg).publish(content, b64, `Site update ${today()}`, setStatus)
      setC(content); setBase(JSON.stringify(content)); setPending({})
      setStatus('Published. The live site updates in about a minute.')
    } catch (e) { setStatus('Could not publish: ' + e.message) } finally { setBusy(false) }
  }

  const pct = overall(c.phases)
  const tabsList = [['animation', 'Animation'], ['couple', 'Couple'], ['render', 'Room color'], ['frames', 'Final frames'], ['progress', 'Steps'], ['images', 'Images'], ['models', '3D models'], ['text', 'Text']]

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
            {tab === 'animation' && (
              <>
                <div className="ad-head"><h2>Animation preview</h2><span className="ad-meta">MP4 (H.264), 40:7 shape, best under 50 MB</span></div>
                <div className="ad-now"><Thumb src={c.animation.src} poster={c.animation.poster} video prev={prev} /></div>
                <Uploader accept="video/mp4,video/webm" label="Replace the animation" onFiles={setAnimation} extra={<Swap label="Change only the cover image" onFiles={setPoster} />} />
                <div className="ad-grid">
                  <label className="wide">Title (put *stars* around the italic words)<input value={c.animation.title} onChange={(e) => sub('animation', { title: e.target.value })} /></label>
                  <label className="wide">Text<input value={c.animation.text} onChange={(e) => sub('animation', { text: e.target.value })} /></label>
                  <label className="wide">Small facts, separated by commas<input value={c.animation.specs.join(', ')} onChange={(e) => sub('animation', { specs: e.target.value.split(/,\s*/) })} /></label>
                </div>
                <div className="ad-head"><h2 className="s">Chapters</h2><button className="ad-ghost" onClick={() => sub('animation', { chapters: [...c.animation.chapters, { t: 0, title: 'New chapter' }] })}>Add a chapter</button></div>
                {c.animation.chapters.map((ch, i) => (
                  <div className="ad-item flat" key={i}>
                    <input className="grow" value={ch.title} onChange={(e) => sub('animation', { chapters: c.animation.chapters.map((x, k) => (k === i ? { ...x, title: e.target.value } : x)) })} />
                    <label className="ad-weight">starts at<input type="number" step="0.1" min="0" value={ch.t} onChange={(e) => sub('animation', { chapters: c.animation.chapters.map((x, k) => (k === i ? { ...x, t: +e.target.value } : x)) })} />sec</label>
                    <button className="ad-x" title="Remove" onClick={() => sub('animation', { chapters: c.animation.chapters.filter((_, k) => k !== i) })}>✕</button>
                  </div>
                ))}
              </>
            )}

            {tab === 'couple' && c.couple && (
              <>
                <div className="ad-head"><h2>The couple</h2><span className="ad-meta">16:9 images, zoomed in on the couple. Same crop for before and after</span></div>
                <p className="ad-meta" style={{ marginBottom: 16, whiteSpace: 'normal' }}>{c.couple.items.some((x) => x.before && x.after) ? 'This section is on the site.' : 'This section is hidden until you add at least one “after” image.'}</p>
                {c.couple.items.map((x, i) => (
                  <div key={i}>
                    <div className="ad-grid"><label className="wide">Name<input value={x.name} onChange={(e) => sub('couple', { items: c.couple.items.map((y, k) => (k === i ? { ...y, name: e.target.value } : y)) })} /></label></div>
                    <div className="ad-pair tall">
                      <div><img src={prev(x.before)} alt="" /><Uploader accept="image/*" label={x.name + ', before'} onFiles={swap('couple', i, 'before')} /></div>
                      <div>{x.after ? <img src={prev(x.after)} alt="" /> : <div className="ad-none">No after image yet</div>}<Uploader accept="image/*" label={x.name + ', after'} onFiles={swap('couple', i, 'after')} /></div>
                    </div>
                  </div>
                ))}
                <div className="ad-grid">
                  <label className="wide">Title<input value={c.couple.title} onChange={(e) => sub('couple', { title: e.target.value })} /></label>
                  <label className="wide">Text<input value={c.couple.text} onChange={(e) => sub('couple', { text: e.target.value })} /></label>
                </div>
              </>
            )}

            {tab === 'render' && (
              <>
                <div className="ad-head"><h2>Room color</h2></div>
                <div className="ad-grid">
                  <label className="wide ad-key">Timeframe for the final render (leave empty to show “{c.render.timeframeEmpty}”)<input value={c.render.timeframe} onChange={(e) => sub('render', { timeframe: e.target.value })} placeholder="For example: Ready by December 28" /></label>
                  <label className="wide">Note under the timeframe<input value={c.render.timeframeNote} onChange={(e) => sub('render', { timeframeNote: e.target.value })} /></label>
                  <label className="wide">Title<input value={c.render.title} onChange={(e) => sub('render', { title: e.target.value })} /></label>
                  <label className="wide">Text<textarea rows="2" value={c.render.text} onChange={(e) => sub('render', { text: e.target.value })} /></label>
                  <label className="wide">Changes, title<input value={c.render.changesTitle} onChange={(e) => sub('render', { changesTitle: e.target.value })} /></label>
                  <label className="wide">Changes, text<input value={c.render.changesText} onChange={(e) => sub('render', { changesText: e.target.value })} /></label>
                </div>
                <div className="ad-pair">
                  <div><img src={prev(c.render.before)} alt="" /><Uploader accept="image/*" label="Replace the before image" onFiles={setRender('before')} /></div>
                  <div><img src={prev(c.render.after)} alt="" /><Uploader accept="image/*" label="Replace the after image" onFiles={setRender('after')} /></div>
                </div>
              </>
            )}

            {tab === 'frames' && (
              <>
                <div className="ad-head"><h2>Final frames</h2><span className="ad-meta">40:7 shape, in the order of the video</span></div>
                <div className="ad-grid">
                  <label className="wide">Title<input value={c.frames.title} onChange={(e) => sub('frames', { title: e.target.value })} /></label>
                  <label className="wide">Text<input value={c.frames.text} onChange={(e) => sub('frames', { text: e.target.value })} /></label>
                </div>
                <Uploader accept="image/*" label="Add frames" onFiles={addFrames} />
                <List items={c.frames.items} setItems={(items) => sub('frames', { items })} render={(g, up, i) => (
                  <>
                    <Thumb src={g.src} prev={prev} />
                    <div className="grow ad-stack"><input value={g.title} onChange={(e) => up({ title: e.target.value })} placeholder="Title" /><input className="small" value={g.note} onChange={(e) => up({ note: e.target.value })} placeholder="Short note" /></div>
                    <Swap onFiles={swap('frames', i)} />
                  </>
                )} />
              </>
            )}

            {tab === 'images' && (
              <>
                <div className="ad-head"><h2>Images</h2><span className="ad-meta">A closer look · {c.picks.items.length} items</span></div>
                <Uploader accept="image/*,video/mp4,video/webm" label="Add images or videos" onFiles={addPicks} />
                <List items={c.picks.items} setItems={(items) => sub('picks', { items })} render={(g, up, i) => (
                  <>
                    <Thumb src={g.src} poster={g.poster} video={!!g.poster} prev={prev} />
                    <input className="grow" value={g.title} onChange={(e) => up({ title: e.target.value })} placeholder="Title" />
                    <Swap accept="image/*,video/mp4" label="Replace" onFiles={swap('picks', i)} />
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

            {tab === 'progress' && (
              <>
                <div className="ad-head"><h2>Steps <span className="ad-big">{pct}%</span></h2>
                  <button className="ad-ghost" onClick={() => set({ phases: [...c.phases, { id: 'p' + Date.now(), title: 'New step', date: '', status: 'next', weight: 10 }] })}>Add a step</button></div>
                <p className="ad-meta" style={{ marginBottom: 16, whiteSpace: 'normal' }}>Done steps show under “What we’ve achieved”. The rest show under “What is left”. Tick “approval” for steps Lisa has to approve: they make up the countdown number. Dates are optional.</p>
                <List items={c.phases} k={(p) => p.id} setItems={(p) => set({ phases: p })} render={(p, up) => (
                  <>
                    <div className="grow ad-stack"><input value={p.title} onChange={(e) => up({ title: e.target.value })} /><input className="small" value={p.note || ''} onChange={(e) => up({ note: e.target.value })} placeholder="Short note (optional)" /></div>
                    <input type="date" value={p.date} onChange={(e) => up({ date: e.target.value })} />
                    <div className="ad-seg">
                      {[['done', 'Done'], ['review', 'Needs approval'], ['active', 'In progress'], ['next', 'Next']].map(([s, l]) => (
                        <button key={s} className={p.status === s ? 'on' : ''} onClick={() => up({ status: s, progress: s === 'active' ? p.progress ?? 0 : undefined })}>{l}</button>
                      ))}
                    </div>
                    {p.status === 'active' && <label className="ad-range"><input type="range" min="0" max="100" step="5" value={p.progress || 0} onChange={(e) => up({ progress: +e.target.value })} />{p.progress || 0}%</label>}
                    <label className="ad-check"><input type="checkbox" checked={!!p.approval} onChange={(e) => up({ approval: e.target.checked })} /> approval</label>
                    <label className="ad-weight" title="How big this step is compared to the others">size<input type="number" min="1" max="50" value={p.weight} onChange={(e) => up({ weight: Math.max(1, +e.target.value || 1) })} /></label>
                  </>
                )} />
              </>
            )}

            {tab === 'text' && (
              <>
                <div className="ad-head"><h2>Text</h2><span className="ad-meta">*stars* make words italic</span></div>
                <div className="ad-grid"><div className="wide ad-show"><b>Show on the site</b>
                  {[['ideas', 'Five ideas'], ['fixes', 'Notes done'], ['couple', 'Couple'], ['render', 'Room color'], ['frames', 'Final frames'], ['picks', 'Images']].map(([k, l]) => (
                    <label className="ad-check" key={k}><input type="checkbox" checked={!c.hidden?.[k]} onChange={(e) => set({ hidden: { ...c.hidden, [k]: !e.target.checked } })} /> {l}</label>
                  ))}</div></div>
                {c.fixes && (
                  <div className="ad-grid">
                    <label className="wide">Notes done, title<input value={c.fixes.title} onChange={(e) => sub('fixes', { title: e.target.value })} /></label>
                    {c.fixes.items.map((x, i) => ['title', 'text'].map((f) => (
                      <label className="wide" key={i + f}>Note {i + 1}, {f}<input value={x[f]} onChange={(e) => sub('fixes', { items: c.fixes.items.map((y, k) => (k === i ? { ...y, [f]: e.target.value } : y)) })} /></label>
                    )))}
                  </div>
                )}
                {[['approvals', 'What is left'], ['achieved', 'What we’ve achieved'], ['feedback', 'Feedback'], ['footer', 'Footer']].map(([k, l]) => (
                  <div className="ad-grid" key={k}>
                    <label className="wide">{l}, title<input value={c[k].title} onChange={(e) => sub(k, { title: e.target.value })} /></label>
                    <label className="wide">{l}, text<input value={c[k].text ?? c[k].note} onChange={(e) => sub(k, k === 'footer' ? { note: e.target.value } : { text: e.target.value })} /></label>
                  </div>
                ))}
                <div className="ad-grid">
                  <label className="wide">Quick feedback buttons, separated by semicolons<input value={c.feedback.chips.join('; ')} onChange={(e) => sub('feedback', { chips: e.target.value.split(/;\s*/) })} /></label>
                  {c.achieved.stats.map((x, i) => (
                    <label key={i}>Number {i + 1}<span className="ad-two2"><input type="number" value={x.n} onChange={(e) => sub('achieved', { stats: c.achieved.stats.map((y, k) => (k === i ? { ...y, n: e.target.value } : y)) })} /><input value={x.l} onChange={(e) => sub('achieved', { stats: c.achieved.stats.map((y, k) => (k === i ? { ...y, l: e.target.value } : y)) })} /></span></label>
                  ))}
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
