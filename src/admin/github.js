// Minimal GitHub client: read content.json and publish everything as ONE commit (one Vercel deploy).
const API = 'https://api.github.com'

export function makeGh({ token, repo, branch }) {
  const h = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }
  const call = async (path, opts = {}) => {
    const r = await fetch(API + path, { ...opts, headers: { ...h, ...(opts.body ? { 'Content-Type': 'application/json' } : {}) } })
    if (!r.ok) {
      let msg = r.status + ''
      try { msg += ' ' + (await r.json()).message } catch {}
      if (r.status === 401) msg = 'Token not accepted. Check it is correct and not expired.'
      if (r.status === 404) msg = 'Repo or branch not found, or the token has no access to it.'
      if (r.status === 403) msg = 'Token can read but not write. Give it Contents: Read and write.'
      throw new Error(msg)
    }
    return r.json()
  }

  return {
    async readContent() {
      const f = await call(`/repos/${repo}/contents/public/content.json?ref=${encodeURIComponent(branch)}`)
      const bytes = Uint8Array.from(atob(f.content.replace(/\n/g, '')), (ch) => ch.charCodeAt(0))
      return JSON.parse(new TextDecoder().decode(bytes))
    },
    // files: [{ path, base64 }]
    async publish(content, files, message, onStep = () => {}) {
      onStep('Reading the repo…')
      const ref = await call(`/repos/${repo}/git/ref/heads/${encodeURIComponent(branch)}`)
      const head = ref.object.sha
      const base = await call(`/repos/${repo}/git/commits/${head}`)
      const tree = []
      let n = 0
      for (const f of files) {
        n++
        onStep(`Uploading file ${n} of ${files.length}…`)
        const b = await call(`/repos/${repo}/git/blobs`, { method: 'POST', body: JSON.stringify({ content: f.base64, encoding: 'base64' }) })
        tree.push({ path: f.path, mode: '100644', type: 'blob', sha: b.sha })
      }
      onStep('Saving content…')
      const json = JSON.stringify(content, null, 1) + '\n'
      const cb = await call(`/repos/${repo}/git/blobs`, { method: 'POST', body: JSON.stringify({ content: json, encoding: 'utf-8' }) })
      tree.push({ path: 'public/content.json', mode: '100644', type: 'blob', sha: cb.sha })
      const t = await call(`/repos/${repo}/git/trees`, { method: 'POST', body: JSON.stringify({ base_tree: base.tree.sha, tree }) })
      onStep('Committing…')
      const c = await call(`/repos/${repo}/git/commits`, { method: 'POST', body: JSON.stringify({ message, tree: t.sha, parents: [head] }) })
      await call(`/repos/${repo}/git/refs/heads/${encodeURIComponent(branch)}`, { method: 'PATCH', body: JSON.stringify({ sha: c.sha }) })
      return c.sha
    },
  }
}

/* ---------- file prep in the browser ---------- */
const today = () => new Date().toLocaleDateString('en-CA')
const slug = (s) => s.toLowerCase().replace(/\.[^.]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'file'
const rnd = () => Math.random().toString(36).slice(2, 6)
export const niceName = (s) => s.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim()

const blobToB64 = (blob) => new Promise((res, rej) => {
  const r = new FileReader()
  r.onload = () => res(String(r.result).split(',')[1])
  r.onerror = rej
  r.readAsDataURL(blob)
})
const canvasBlob = (cv, q = 0.86) => new Promise((res) => cv.toBlob(res, 'image/webp', q))

export async function prepImage(file, maxSide = 2560) {
  const bmp = await createImageBitmap(file)
  const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height))
  const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k)
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h
  cv.getContext('2d').drawImage(bmp, 0, 0, w, h)
  const blob = await canvasBlob(cv)
  const name = `${today()}-${slug(file.name)}-${rnd()}.webp`
  return { src: `/media/uploads/${name}`, w, h, blob, files: [{ path: `public/media/uploads/${name}`, blob }] }
}

export async function prepVideo(file) {
  const url = URL.createObjectURL(file)
  const v = document.createElement('video')
  v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url
  await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(new Error('This video format cannot be read in the browser. Use MP4 (H.264).')) })
  await new Promise((res) => { v.onseeked = res; v.currentTime = Math.min(0.6, (v.duration || 1) / 2) })
  const k = Math.min(1, 1600 / Math.max(v.videoWidth, v.videoHeight))
  const cv = document.createElement('canvas'); cv.width = Math.round(v.videoWidth * k); cv.height = Math.round(v.videoHeight * k)
  cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height)
  const poster = await canvasBlob(cv, 0.82)
  const base = `${today()}-${slug(file.name)}-${rnd()}`
  const ext = (file.name.split('.').pop() || 'mp4').toLowerCase()
  return {
    src: `/media/uploads/${base}.${ext}`, poster: `/media/uploads/${base}.webp`,
    w: v.videoWidth, h: v.videoHeight, blob: file, posterBlob: poster,
    files: [{ path: `public/media/uploads/${base}.${ext}`, blob: file }, { path: `public/media/uploads/${base}.webp`, blob: poster }],
  }
}

export async function filesToB64(files) {
  return Promise.all(files.map(async (f) => ({ path: f.path, base64: await blobToB64(f.blob) })))
}
