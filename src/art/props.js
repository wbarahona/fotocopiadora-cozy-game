import { paint, rows } from '../engine/sprite.js'
import { textSprite } from '../engine/text.js'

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

export const PLANT = rows('plant', [
  '......kk........',
  '.....kvvk..kk...',
  '....kvvVk.kvvk..',
  '..kkkvVvkkvvVk..',
  '.kvvkkvVkvvVk...',
  '.kvVVvkvvvVkkk..',
  '..kvvVvvvVkvvvk.',
  '...kkvvVvvvvVVk.',
  '.kkvvvVvvVvvkk..',
  'kvvVVvvvVvVVvk..',
  'kvvvvkvvvVvvvvk.',
  '.kkkkvVvvVkkkk..',
  '....kvvVvvk.....',
  '...kkkkkkkkkk...',
  '..kooooooooook..',
  '..kllllllllllk..',
  '...kooooooook...',
  '...kooooooook...',
  '...kOooooooOk...',
  '....kOooooOk....',
  '....kOOOOOOk....',
  '.....kkkkkk.....',
])

// Water cooler ("garrafón").
export const COOLER = paint(16, 26, (g) => {
  g.box(3, 0, 10, 12, 'c')
  for (const [x, y] of [[3, 0], [12, 0], [3, 11], [12, 11]]) g.px(x, y, '.')
  g.rect(4, 6, 8, 5, 'C')
  g.vline(5, 2, 7, 'w')
  g.box(6, 11, 4, 3, 'c')
  g.box(2, 13, 12, 13, 'w')
  g.vline(12, 14, 11, 'G')
  g.rect(4, 16, 2, 2, 'b')
  g.rect(10, 16, 2, 2, 'r')
  g.hline(4, 21, 8, 'g')
})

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

export const SIGN = paint(80, 14, (g) => {
  g.box(0, 0, 80, 14, 'w')
  g.hline(1, 1, 78, 'r')
  g.hline(1, 12, 78, 'r')
  const text = textSprite('Fotocopias L.1', 'B', { trim: true })
  g.stamp(text, Math.floor((80 - text[0].length) / 2), Math.floor((14 - text.length) / 2))
})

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
