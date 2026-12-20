// ─────────────────────────────────────────────────────────────
//  ALL SITE CONTENT LIVES HERE.
//  To post an update: drop images/videos into /public/media/...
//  then edit the lists below. Nothing else needs to change.
//  status: 'done' | 'active' | 'next'
// ─────────────────────────────────────────────────────────────

export const project = {
  client: 'Innova of USA',
  title: 'Anamorphic Wall Video',
  event: 'AHR Expo 2027',
  venue: 'McCormick Place, Chicago',
  screen: '40 × 7 ft LED wall',
  artist: 'Daniyal Murtaza',
  lastUpdated: '2026-12-20',
  // Dates shown to the client. Update these whenever the plan changes.
  milestones: {
    firstDraft: '2026-12-27',
    finalVideo: '2027-01-05',
    expo: '2027-01-25',
  },
  headline: 'The Casoni Tower, the NYC skyline and the drone shot are done. Next up: the final room updates and the first animation draft.',
}

// Weight = how big each phase is in the overall progress bar.
// progress = 0–100 for the active phases.
export const phases = [
  { id: 'kickoff', title: 'Kickoff and storyboard', date: '2026-12-07', status: 'done', weight: 5,
    note: 'Storyboard reviewed, screen size and sweet spot locked.' },
  { id: 'style', title: 'Style frames and 3D product models', date: '2026-12-09', status: 'done', weight: 10,
    note: 'All four HVAC products modeled, first skyline and grille frames.' },
  { id: 'rev1', title: 'Room, revision 01', date: '2026-12-15', status: 'done', weight: 10,
    note: 'Curtains removed, couple back on the sofa, real-size Vertical Stack, labels in Poppins.' },
  { id: 'rev2', title: 'Room, revision 02', date: '2026-12-17', status: 'done', weight: 10,
    note: 'Upscale dining set, consistent art, consistent NYC view through every window.' },
  { id: 'rev3', title: 'Room, revision 03', date: '2026-12-21', status: 'active', progress: 40, weight: 10,
    note: 'Realistic couple, Vertical Stack in the center column, wall-to-wall windows, neutral art.' },
  { id: 'tower', title: 'Casoni Tower, NYC skyline and drone shot', date: '2026-12-20', status: 'done', weight: 15,
    note: 'The real Casoni Tower and the Midtown skyline built at real size and placement, plus the drone shot through the vertical fins.' },
  { id: 'draft', title: 'Animation, first draft', date: '2026-12-27', status: 'next', weight: 20,
    note: 'The full 30-second loop: skyline, fly-through the fins, the room and the products.' },
  { id: 'review', title: 'Your review and polish', date: '2026-12-31', status: 'next', weight: 10,
    note: 'One round of notes on the draft, then lighting and detail polish.' },
  { id: 'final', title: 'Final video delivery', date: '2027-01-05', status: 'next', weight: 10,
    note: 'Full-resolution loop, tested for the 40 × 7 ft screen.' },
]

export const latest = {
  label: 'Latest update',
  date: '2026-12-20',
  title: 'Tower and skyline done, room updates next',
  summary:
    'The exterior is complete: the Casoni Tower, the surrounding NYC skyline and the drone shot. Your room notes from Thursday are being applied now.',
  items: [
    { text: 'Replace the couple with realistic, photoscanned people', status: 'active' },
    { text: 'Move the Vertical Stack to the center column, same width', status: 'active' },
    { text: 'Wall-to-wall windows with frames on the window wall', status: 'active' },
    { text: 'Artwork only behind the sofa and the dining table', status: 'active' },
    { text: 'More neutral artwork', status: 'active' },
    { text: 'Casoni Tower modeled to the real building', status: 'done' },
    { text: 'NYC skyline modeled at real size and placement', status: 'done' },
    { text: 'Drone shot through the vertical fins', status: 'done' },
  ],
}

// Shown at the very top of the site. Put the newest renders and clips here.
// Files go in /public/media/latest/. Anything that is missing is skipped automatically.
export const highlight = {
  date: '2026-12-20',
  label: 'New this update',
  title: 'The Casoni Tower and the NYC skyline, built.',
  summary: 'The Casoni Tower at 989 Sixth Avenue, built to the architect’s 785 ft, 70-story scheme, set inside the real Midtown skyline from NYC’s own 3D city survey, with the Empire State Building just blocks away.',
  points: ['Casoni Tower, built to the 785 ft, 70-story scheme', 'Midtown skyline at real size and placement', 'Drone shot through the vertical fins'],
  media: [
    { type: 'video', src: '/media/latest/casoni-360-rendered.mp4', poster: '/media/latest/casoni-360-rendered.jpg', caption: 'Casoni Tower, 360° turnaround' },
    { type: 'image', src: '/media/latest/midtown-a.webp', caption: 'Midtown skyline with the Empire State Building', wide: true },
    { type: 'image', src: '/media/latest/casoni-sixth-avenue.webp', caption: 'Casoni from Sixth Avenue' },
    { type: 'image', src: '/media/latest/site-d.webp', caption: 'The site at Sixth Ave and West 37th St', wide: true },
    { type: 'image', src: '/media/latest/casoni-arrival.webp', caption: 'The podium and the arrival' },
    { type: 'image', src: '/media/latest/casoni-sky-terrace.webp', caption: 'Sky terrace' },
    { type: 'image', src: '/media/latest/casoni-lantern.webp', caption: 'The crown, lit' },
    { type: 'image', src: '/media/latest/sixth-avenue-b.webp', caption: 'Looking down Sixth Avenue', wide: true },
    { type: 'image', src: '/media/latest/upper-floor-c.webp', caption: 'The view from an upper floor', wide: true },
    { type: 'image', src: '/media/latest/casoni-south-return.webp', caption: 'South side of the tower' },
    { type: 'video', src: '/media/latest/casoni-360-model.mp4', poster: '/media/latest/casoni-360-model.jpg', caption: 'Model pass, 360° turnaround' },
  ],
}

// Before / after comparison (same camera, two revisions)
export const compare = {
  before: { src: '/media/img/room-rev1-labels.webp', label: 'First pass' },
  after: { src: '/media/img/room-rev2-labels.webp', label: 'Revision 02' },
}

export const galleryTabs = ['All', 'Room', 'Couple', 'Products', 'Tower and city']

export const gallery = [
  { src: '/media/latest/midtown-a.webp', title: 'Midtown skyline with the Empire State Building', tag: 'Tower and city', date: '2026-12-20', wide: true },
  { src: '/media/latest/site-d.webp', title: 'The Casoni site at Sixth Ave and West 37th St', tag: 'Tower and city', date: '2026-12-20', wide: true },
  { src: '/media/latest/sixth-avenue-b.webp', title: 'Looking down Sixth Avenue', tag: 'Tower and city', date: '2026-12-20', wide: true },
  { src: '/media/latest/upper-floor-c.webp', title: 'The view from an upper floor', tag: 'Tower and city', date: '2026-12-20', wide: true },
  { src: '/media/img/room-rev3.webp', title: 'Room with the NYC view', tag: 'Room', date: '2026-12-17', wide: true },
  { src: '/media/img/room-rev2.webp', title: 'Room, revision 02', tag: 'Room', date: '2026-12-15', wide: true },
  { src: '/media/img/room-rev2-labels.webp', title: 'Products breaking out, with labels', tag: 'Products', date: '2026-12-15', wide: true },
  { src: '/media/img/room-3d.webp', title: 'How the depth illusion works', tag: 'Room', date: '2026-12-09', wide: true },
  { src: '/media/img/couple-closeup.webp', title: 'The couple on the sofa', tag: 'Couple', date: '2026-12-15' },
  { src: '/media/img/room-corner.webp', title: 'Vertical Stack in its wall opening', tag: 'Room', date: '2026-12-15' },
  { src: '/media/latest/casoni-sixth-avenue.webp', title: 'Casoni from Sixth Avenue', tag: 'Tower and city', date: '2026-12-20' },
  { src: '/media/latest/casoni-arrival.webp', title: 'The podium and the arrival', tag: 'Tower and city', date: '2026-12-20' },
  { src: '/media/latest/casoni-sky-terrace.webp', title: 'Sky terrace', tag: 'Tower and city', date: '2026-12-20' },
  { src: '/media/latest/casoni-lantern.webp', title: 'The crown, lit', tag: 'Tower and city', date: '2026-12-20' },
  { src: '/media/latest/casoni-south-return.webp', title: 'South side of the tower', tag: 'Tower and city', date: '2026-12-20' },
  { src: '/media/latest/casoni-golden-light.webp', title: 'Casoni in golden light', tag: 'Tower and city', date: '2026-12-20' },
  { src: '/media/img/prod-fancoil.webp', title: 'Indoor Fan Coil', tag: 'Products', date: '2026-12-09' },
  { src: '/media/img/prod-erv.webp', title: 'ERV System', tag: 'Products', date: '2026-12-09' },
  { src: '/media/img/prod-exhaust.webp', title: 'Bathroom Exhaust Fan', tag: 'Products', date: '2026-12-09' },
  { src: '/media/img/prod-outdoor.webp', title: 'Outdoor Unit', tag: 'Products', date: '2026-12-09' },
]

export const videos = [
  { src: '/media/latest/casoni-360-rendered.mp4', poster: '/media/latest/casoni-360-rendered.jpg',
    title: 'Casoni Tower, 360° turnaround', note: 'Rendered pass', date: '2026-12-20', kind: 'Tower' },
  { src: '/media/latest/casoni-360-model.mp4', poster: '/media/latest/casoni-360-model.jpg',
    title: 'Casoni Tower, model pass', note: 'Clean geometry, 360°', date: '2026-12-20', kind: 'Tower' },
  { src: '/media/video/couple-animation-preview.mp4', poster: '/media/video/couple-animation-preview.jpg',
    title: 'Couple animation preview', note: 'Clay pass, timing and body language', date: '2026-12-15', kind: 'Preview' },
  // Add more: { src: '/media/video/draft-01.mp4', poster: '...', title: 'Animation draft 01', note: '', date: '', kind: 'Draft' },
]

export const upcomingVideos = [
  { title: 'Animation, first draft', when: 'firstDraft' },
  { title: 'Final 40 × 7 ft loop', when: 'finalVideo' },
]

// 360° walkthrough. Set src to an equirectangular image or video (2:1) when ready.
export const pano = { src: null, type: 'image', title: '360° look around the room' }

export const models = [
  { src: '/media/models/fancoil.glb', title: 'Indoor Fan Coil', note: 'Ceiling unit, as it appears in the room' },
  { src: '/media/models/erv.glb', title: 'ERV System', note: 'Energy recovery ventilator' },
  { src: '/media/models/exhaustfan.glb', title: 'Bathroom Exhaust Fan', note: 'Grille-free ceiling exhaust' },
  { src: '/media/models/outdoorunit.glb', title: 'Outdoor Unit', note: 'VRF condensing unit' },
]

export const revisions = [
  { round: 'Round 04', date: '2026-12-17', status: 'active', items: [
    'Realistic-looking couple', 'Vertical Stack in the center column', 'Wall-to-wall windows with frames',
    'Art only behind the sofa and the dining table', 'More neutral artwork' ] },
  { round: 'Round 03', date: '2026-12-16', status: 'done', items: [
    'Upscale dining table, Roche Bobois inspired', 'Upscale, consistent artwork', 'Consistent view from every window' ] },
  { round: 'Round 02', date: '2026-12-15', status: 'done', items: [
    'Couple not covered by the products', 'Vertical Stack and door at real size', 'Rough-in box added',
    'Curtains and window bars removed', 'Dining table instead of the corner seating' ] },
  { round: 'Round 01', date: '2026-12-09', status: 'done', items: [
    'Use the real Casoni Tower and NYC skyline', 'Keep the building upright, fly through vertical fins',
    '3D product labels', 'Match the real room and bring back the couple' ] },
]

export const deliverables = [
  { title: 'Wall video', detail: 'Casoni apartment story · 30 s loop', status: 'active' },
  { title: 'Factory video', detail: 'Starts after the Wall video is approved', status: 'next' },
  { title: 'Lineup video', detail: 'Six characters', status: 'next' },
  { title: 'Logo bumper', detail: 'Butterfly to the Innova logo · 5–6 s', status: 'next' },
]

export const waitingOn = [
  'Screen pixel resolution, frame rate and max file size',
  'End card text and URL',
  'Rough-in box photos and videos',
]
