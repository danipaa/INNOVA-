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
  headline: 'The room is approved in direction. Now building the Casoni Tower and the NYC skyline.',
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
  { id: 'tower', title: 'Casoni Tower and NYC skyline', date: '2026-12-23', status: 'active', progress: 60, weight: 15,
    note: 'Tower and skyline modeled at real scale. Photoreal facades and sunset lighting in progress.' },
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
  title: 'Revision 03 is underway',
  summary:
    'Your notes from Thursday are being applied. The tower and the skyline are modeled, and the room is getting its final layout.',
  items: [
    { text: 'Replace the couple with realistic, photoscanned people', status: 'active' },
    { text: 'Move the Vertical Stack to the center column, same width', status: 'active' },
    { text: 'Wall-to-wall windows with frames on the window wall', status: 'active' },
    { text: 'Artwork only behind the sofa and the dining table', status: 'active' },
    { text: 'More neutral artwork', status: 'active' },
    { text: 'Casoni Tower modeled to the real building', status: 'done' },
    { text: 'NYC skyline modeled at real size and placement', status: 'done' },
    { text: 'Photoreal facades and sunset sky on the skyline', status: 'active' },
  ],
}

// Before / after comparison (same camera, two revisions)
export const compare = {
  before: { src: '/media/img/room-rev1-labels.webp', label: 'First pass' },
  after: { src: '/media/img/room-rev2-labels.webp', label: 'Revision 02' },
}

export const galleryTabs = ['All', 'Room', 'Couple', 'Products', 'Tower and city']

export const gallery = [
  { src: '/media/img/room-rev3.webp', title: 'Room with the NYC view', tag: 'Room', date: '2026-12-17', wide: true },
  { src: '/media/img/room-rev2.webp', title: 'Room, revision 02', tag: 'Room', date: '2026-12-15', wide: true },
  { src: '/media/img/room-rev2-labels.webp', title: 'Products breaking out, with labels', tag: 'Products', date: '2026-12-15', wide: true },
  { src: '/media/img/room-3d.webp', title: 'How the depth illusion works', tag: 'Room', date: '2026-12-09', wide: true },
  { src: '/media/img/couple-closeup.webp', title: 'The couple on the sofa', tag: 'Couple', date: '2026-12-15' },
  { src: '/media/img/room-corner.webp', title: 'Vertical Stack in its wall opening', tag: 'Room', date: '2026-12-15' },
  { src: '/media/img/casoni-full.webp', title: 'Casoni Tower model', tag: 'Tower and city', date: '2026-12-10' },
  { src: '/media/img/casoni-crown.webp', title: 'Casoni crown and fins', tag: 'Tower and city', date: '2026-12-10' },
  { src: '/media/img/prod-fancoil.webp', title: 'Indoor Fan Coil', tag: 'Products', date: '2026-12-09' },
  { src: '/media/img/prod-erv.webp', title: 'ERV System', tag: 'Products', date: '2026-12-09' },
  { src: '/media/img/prod-exhaust.webp', title: 'Bathroom Exhaust Fan', tag: 'Products', date: '2026-12-09' },
  { src: '/media/img/prod-outdoor.webp', title: 'Outdoor Unit', tag: 'Products', date: '2026-12-09' },
  { src: '/media/img/clay-1.webp', title: 'Couple animation, clay pass', tag: 'Couple', date: '2026-12-15' },
]

export const videos = [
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
