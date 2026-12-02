import { paint, rows } from '../engine/sprite.js'
import { textBlock } from '../engine/text.js'
import { DEFAULT_SHOP_NAME } from '../shopName.js'

export const COPIER = rows('copier', [
  '................',
  '..kkkkkkkkkkkk..',
  '.kGGGGGGGGGGGGk.',
  '.kGwwwwwwwwwwGk.',
  '.kGwwwwwwwwwwGk.',
  '.kGGGGGGGGGGGGk.',
  '.kkkkkkkkkkkkkk.',
  '.kKKKKgbgygrggk.',
  '.kggggggggggggk.',
  '.kkkkkkkkkkkkkk.',
  '.kGGGGGGGGGGGGk.',
  '.kGGGGkkkkGGGGk.',
  '.kGGGGGGGGGGGGk.',
  '.kggggggggggggk.',
  '.kGGGGGGGGGGGGk.',
  '.kGGGGkkkkGGGGk.',
  '.kGGGGGGGGGGGGk.',
  '.kggggggggggggk.',
  '.kGGGGGGGGGGGGk.',
  '.kGGGGkkkkGGGGk.',
  '.kGGGGGGGGGGGGk.',
  '.kggggggggggggk.',
  '.kkkkkkkkkkkkkk.',
  '..KK........KK..',
])

// Back shelf, empty: the stock boxes are drawn on it by how much stock there is (caseGoods.js).
export const SHELF = paint(32, 32, (g) => {
  g.box(0, 0, 32, 32, 'O')
  g.rect(1, 1, 30, 3, 'l')
  g.hline(1, 1, 30, 'u')
  g.hline(1, 4, 30, 'k')
  const levels = [
    { y: 6, h: 7 },
    { y: 15, h: 7 },
    { y: 24, h: 6 },
  ]
  for (const { y, h } of levels) {
    g.rect(3, y, 26, h, 'K')
    if (y + h + 1 < 31) {
      g.hline(1, y + h, 30, 'l')
      g.hline(1, y + h + 1, 30, 'O')
    }
  }
})

// Filled ellipse (for 3/4 round things: pot rims, bottle ends).
function ellipse(g, cx, cy, rx, ry, c) {
  for (let y = -ry; y <= ry; y++)
    for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx + 0.3) + (y * y) / (ry * ry + 0.3) <= 1) g.px(cx + x, cy + y, c)
}

// Potted plant in 3/4: clay pot with its round mouth seen from above (soil inside), leaves
// fanning up and out, a couple drooping over the front of the rim.
// colors: [back leaves, leaves, lit tips] (green, then yellowish, then brown as it dries);
// dead: bare dry twigs and a fallen leaf.
function makePlant([back, mid, tip], dead = false) {
  const W = 16, H = 26, cx = 8, base = 17 // where the leaves come out (pot mouth)
  // leaves: [angle in degrees (0 = right, -90 = up), length, color], back ones first
  const LEAVES = dead
    ? [[-100, 10, back], [-70, 8, back], [-130, 7, back]]
    : [
        [-96, 15, back], [-66, 13, back], [-124, 12, back], [-36, 11, mid], [-146, 11, mid],
        [-82, 12, mid], [-12, 8, mid], [-170, 8, mid], [24, 7, tip], [154, 7, tip],
      ]
  const leaves = []
  for (const [deg, len, c] of LEAVES) {
    const leafPx = new Map()
    leaves.push(leafPx)
    const a = (deg * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a)
    for (let t = 0.15; t <= 1; t += 0.04) {
      const w = dead ? 0 : Math.sin(Math.PI * t) * 1.3
      const px = cx + dx * len * t, py = base + dy * len * t
      for (let o = -w; o <= w; o += 0.5) leafPx.set(`${Math.round(px - dy * o)},${Math.round(py + dx * o)}`, t > 0.55 && c !== back ? tip : c)
    }
  }
  return paint(W, H, (g) => {
    // pot body (tapers down), dark right side
    for (let y = 18; y < 25; y++) {
      const rx = 6 - Math.floor((y - 18) / 3)
      g.hline(cx - rx, y, rx * 2 + 1, 'o')
      g.px(cx + rx, y, 'O')
      g.px(cx + rx - 1, y, 'O')
      g.px(cx - rx - 1, y, 'k')
      g.px(cx + rx + 1, y, 'k')
    }
    g.hline(cx - 4, 25, 9, 'k')
    // rim seen from above: outline, lip, soil inside
    ellipse(g, cx, 17, 7, 3, 'k')
    ellipse(g, cx, 17, 6, 2, 'l')
    ellipse(g, cx, 17, 4, 1, 'D')
    g.hline(cx - 5, 19, 11, 'u') // lit front of the lip
    // leaves back to front, each with its own dark outline so they read separately
    const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H
    for (const leaf of leaves) {
      for (const key of leaf.keys()) {
        const [x, y] = key.split(',').map(Number)
        for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
          if (!leaf.has(`${x + ox},${y + oy}`) && inside(x + ox, y + oy)) g.px(x + ox, y + oy, 'k')
      }
      for (const [key, c] of leaf) {
        const [x, y] = key.split(',').map(Number)
        if (inside(x, y)) g.px(x, y, c)
      }
    }
    if (dead) {
      g.rect(10, 16, 3, 1, 'd') // a fallen dry leaf on the soil
      g.px(11, 17, 'D')
    }
  })
}
export const PLANT_STAGES = {
  green: makePlant(['V', 'v', 'x']),
  yellow: makePlant(['J', 'j', 'y']),
  brown: makePlant(['D', 'd', 'l']),
  dead: makePlant(['O', 'O', 'O'], true),
}
export const PLANT = PLANT_STAGES.green

// Water cooler in 3/4: the upside-down blue garrafón on top (its round bottom faces up,
// ribs, a highlight), its neck into the white cabinet's top, and the front with the cold and
// hot taps, a grated drip tray and a little door.
export const COOLER = rows('cooler', [
  '....kkkkkkkk....',
  '...kccwccccCk...',
  '...kCcccccCCk...',
  '...kwcccccCCk...',
  '...kwcccccCCk...',
  '...kCCCCCCCCk...',
  '...kwcccccCCk...',
  '...kwcccccCCk...',
  '...kCCCCCCCCk...',
  '...kwcccccCCk...',
  '....kccccCCk....',
  '......kCCk......',
  '..kkkkkkkkkkkk..',
  '..kwwwgCCgwwwk..',
  '..kwwwwwwwwwwk..',
  '..kGGGGGGGGGgk..',
  '..kGGGGGGGGGgk..',
  '..kGbbGGGGrrgk..',
  '..kGgKGGGGKggk..',
  '..kGGGGGGGGGgk..',
  '..kGgGgGgGgGgk..',
  '..kGGGGGGGGGgk..',
  '..kGggggggggGk..',
  '..kGgGGGGGGgGk..',
  '..kGgGGGGGKgGk..',
  '..kGggggggggGk..',
  '..kGGGGGGGGGgk..',
  '..kkkkkkkkkkkk..',
])

// Waiting bench.
export const BENCH = paint(32, 16, (g) => {
  g.box(0, 1, 32, 12, 'l')
  g.hline(1, 2, 30, 'u')
  g.hline(1, 5, 30, 'o')
  g.hline(1, 8, 30, 'o')
  g.rect(1, 10, 30, 2, 'O')
  g.rect(2, 13, 3, 3, 'k')
  g.rect(27, 13, 3, 3, 'k')
})

// Wooden counter section for the cash register, 2 tiles wide.
export const REGISTER_COUNTER = paint(32, 20, (g) => {
  g.rect(0, 0, 32, 20, 'k')
  g.rect(1, 1, 30, 9, 'l')
  g.hline(1, 1, 30, 'u')
  g.rect(1, 11, 30, 8, 'o')
  g.hline(1, 17, 30, 'O')
  g.vline(16, 12, 5, 'O')
})

// Glass display case ("vitrina"), 2 tiles wide, without its glass: the goods inside and
// the see-through glass over them are drawn by the game (caseGoods.js).
export const DISPLAY_CASE = paint(32, 20, (g) => {
  g.rect(0, 0, 32, 20, 'k')
  // aluminum frame; inside floor seen through the top (rows 2-9)
  g.rect(1, 1, 30, 9, 'G')
  g.rect(2, 2, 28, 8, 'q')
  g.hline(2, 2, 28, 'Q') // back edge
  g.hline(1, 10, 30, 'g')
  // inside seen through the front (rows 11-16)
  g.rect(1, 11, 30, 6, 'g')
  g.rect(2, 11, 28, 6, 'Q')
  g.vline(1, 11, 6, 'G')
  g.vline(30, 11, 6, 'G')
  // wooden base
  g.rect(1, 17, 30, 2, 'O')
})

export const CASH_BOX = paint(14, 10, (g) => {
  g.box(0, 2, 14, 8, 'g')
  g.rect(1, 3, 12, 2, 'G')
  g.box(2, 0, 6, 3, 'K')
  g.px(3, 1, 'y')
  g.hline(1, 7, 12, 'K')
})

export const PAPERS = paint(12, 6, (g) => {
  g.box(0, 0, 12, 6, 'w')
  g.hline(1, 2, 10, 'G')
  g.hline(1, 4, 10, 'G')
})

// Window frame with metal bars ("balcones"). The glass is see-through: the sky is
// painted behind it by time of day (see WINDOW_GLASS).
export const WINDOW = paint(32, 22, (g) => {
  g.box(0, 0, 32, 22, 'w')
  g.rect(2, 2, 28, 17, '.')
  for (const x of [7, 12, 17, 22, 27]) g.vline(x, 2, 17, 'K')
  g.hline(2, 8, 28, 'K')
  g.hline(1, 19, 30, 'G')
})
export const WINDOW_GLASS = { dx: 2, dy: 2, w: 28, h: 17, treesFrom: 12 } // inside the frame

// Ceiling fluorescent tube, off and on.
const tube = (on) =>
  paint(22, 5, (g) => {
    g.box(0, 0, 22, 5, 'G')
    g.rect(2, 1, 18, 3, on ? 'w' : 'g')
    if (on) g.hline(3, 2, 16, 't')
  })
export const TUBE = { off: tube(false), on: tube(true) }

// The shop's name on the back wall: white board with red stripes, the name in one line. At least
// 80 wide (as wide as "Fotocopias L.1" used to be), wider for long names: its right edge stays
// next to the window, it grows to the left. Taller if accents or descenders need it.
export const SIGN_RIGHT = 124 // room pixels: the window starts at 128
const wallSigns = new Map()
export function wallSign(name) {
  if (wallSigns.has(name)) return wallSigns.get(name)
  const text = textBlock([name], 'B')
  const w = Math.max(80, text[0].length + 8), h = Math.max(14, text.length + 7)
  const grid = paint(w, h, (g) => {
    g.box(0, 0, w, h, 'w')
    g.hline(1, 1, w - 2, 'r')
    g.hline(1, h - 2, w - 2, 'r')
    g.stamp(text, Math.floor((w - text[0].length) / 2), Math.floor((h - text.length) / 2))
  })
  wallSigns.set(name, grid)
  return grid
}
export const SIGN = wallSign(DEFAULT_SHOP_NAME)

export const MAT = paint(32, 14, (g) => {
  g.rect(0, 0, 32, 14, 'R')
  g.rect(2, 2, 28, 10, 'r')
  for (let x = 5; x < 28; x += 4) g.vline(x, 3, 8, 'R')
})

// Ceiling fan: two frames, rotated 45°, alternate to spin.
export const FAN = [
  paint(40, 40, (g) => {
    g.rect(3, 18, 34, 4, 'O')
    g.rect(18, 3, 4, 34, 'O')
    g.rect(4, 19, 32, 2, 'o')
    g.rect(19, 4, 2, 32, 'o')
    g.disc(20, 20, 4, 'k')
    g.disc(20, 20, 3, 'G')
  }),
  paint(40, 40, (g) => {
    for (const d of [-1, 0, 1]) {
      g.line(7 + d, 7 - d, 32 + d, 32 - d, 'O')
      g.line(32 + d, 7 + d, 7 + d, 32 + d, 'O')
    }
    g.line(7, 7, 32, 32, 'o')
    g.line(32, 7, 7, 32, 'o')
    g.disc(20, 20, 4, 'k')
    g.disc(20, 20, 3, 'G')
  }),
]
