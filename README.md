# Innova · Wall Video · Progress site

A private progress page for Lisa (Innova of USA) showing the AHR Expo 2027 wall video: roadmap, latest revision, renders, videos, 3D models and the revision log.

Built with React, Vite, Framer Motion, Lenis smooth scroll, a WebGL silk background, React Bits-style effects and Google model-viewer.

## Posting an update (no coding needed)

1. Put new files in `public/media/`:
   - images → `public/media/img/` (`.webp` or `.jpg`, about 2400 px wide)
   - videos → `public/media/video/` (`.mp4`, H.264, under ~20 MB)
   - 3D models → `public/media/models/` (`.glb`)
2. Open `src/data/project.js` and edit the lists:
   - `project.lastUpdated` and `project.milestones` (draft and final dates)
   - `phases`: change `status` to `'done'`, `'active'` or `'next'`; set `progress` (0–100) on active phases
   - `latest`: this round's checklist
   - `gallery`, `videos`, `models`, `revisions`, `deliverables`, `waitingOn`
   - `pano.src`: point to a 2:1 equirectangular image or video to switch on the 360° viewer
3. Commit and push. Vercel redeploys automatically.

The overall percentage is calculated from the phases and their weights, so it updates by itself.

## Run locally

```
npm install
npm run dev
```

## Deploy on Vercel

Import the GitHub repo in Vercel. Framework preset: **Vite**. Build command `npm run build`, output folder `dist`. No settings needed.
