# Innova · Wall Video progress site

Vite + React + framer-motion. Everything shown on the site lives in `public/content.json`.

Page order: 3D preview, animation preview, rendered look (drag to compare), selected work, what is left, what we've achieved, feedback, footer.

The timeframe for the rendered version is `render.timeframe` (admin, "Rendered look" tab). While it is empty the site says "Timeframe coming shortly".

## Updating
Open `/admin` on the live site, paste a GitHub fine-grained token (this repo only, Contents: Read and write), edit, then **Publish changes**.
Publishing makes one commit; Vercel redeploys in about a minute.

- Images are converted to WebP in the browser (max 2560 px) and saved to `public/media/uploads/`.
- Videos: MP4 (H.264), under 95 MB each. A poster frame is made automatically.
- Removing an item hides it; the file stays in the repo.

## Local
`npm install` then `npm run dev`.
