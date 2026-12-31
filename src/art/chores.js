// Art for the shop chores: the mop and its bucket, dirt on the floor, the water drop that asks
// for attention, the watering can, the clerk's cup and the sparkle after a job well done.
import { paint } from '../engine/sprite.js'

// Mop standing in its bucket, leaning on the wall (the object in the corner).
export const MOP_IN_BUCKET = paint(16, 30, (g) => {
  // stick, leaning a bit
  g.line(9, 0, 7, 19, 'O')
  g.line(10, 0, 8, 19, 'o')
  g.px(9, 0, 'k')
  // mop head hanging into the bucket
  g.rect(4, 17, 8, 4, 'G')
  for (let x = 4; x < 12; x += 2) g.vline(x, 19, 3, 'g')
  // bucket (seen in 3/4: rim from above, then its side)
  g.box(2, 20, 12, 3, 'B')
  g.rect(3, 21, 10, 1, 'C') // water
  g.box(3, 22, 10, 8, 'b')
  g.vline(11, 23, 6, 'B')
  g.hline(4, 24, 6, 'c') // shine
})
// Just the bucket, while the clerk carries the mop.
export const BUCKET = paint(16, 30, (g) => {
  g.box(2, 20, 12, 3, 'B')
  g.rect(3, 21, 10, 1, 'C')
  g.box(3, 22, 10, 8, 'b')
  g.vline(11, 23, 6, 'B')
  g.hline(4, 24, 6, 'c')
})

// The mop in the clerk's hands: stick up to the hands, head on the floor in front.
export const MOP_HELD = paint(12, 22, (g) => {
  g.line(9, 0, 4, 16, 'O')
  g.line(10, 0, 5, 16, 'o')
  g.box(0, 16, 11, 5, 'G')
  for (let x = 1; x < 10; x += 2) g.vline(x, 18, 4, 'g')
})

// Dirt on a floor tile, three levels: specks, shoe prints, a muddy mess with a paper scrap.
const specks = (g, seed, n) => {
  for (let i = 0; i < n; i++) g.px((seed * 7 + i * 5) % 14 + 1, (seed * 3 + i * 7) % 14 + 1, i % 2 ? 'D' : 'd')
}
const print = (g, x, y) => {
  g.rect(x, y, 3, 4, 'D')
  g.rect(x, y + 5, 3, 2, 'D')
}
export const DIRT = [0, 1, 2].map((v) => [
  paint(16, 16, (g) => specks(g, v + 1, 6)),
  paint(16, 16, (g) => {
    specks(g, v + 2, 8)
    print(g, 3 + v, 3)
    print(g, 9, 7 - v)
  }),
  paint(16, 16, (g) => {
    for (const [x, y, r] of [[7, 8, 4], [10, 6, 3], [5, 10, 3]]) g.disc(x, y, r, 'D')
    for (const [x, y, r] of [[7, 8, 2], [10, 6, 1]]) g.disc(x, y, r, 'd')
    print(g, 1, 1 + v)
    specks(g, v + 3, 6)
    g.rect(11 - v, 11, 3, 3, 'w') // paper scrap
    g.px(12 - v, 12, 'G')
  }),
])

// Muddy footprints (rainy days): a left and a right shoe walking in, with a few splashes.
// Two variants so a trail doesn't look stamped.
const shoe = (g, x, y) => {
  g.rect(x + 1, y, 2, 1, 'O')
  g.rect(x, y + 1, 4, 2, 'O')
  g.rect(x + 1, y + 3, 2, 1, 'O')
  g.px(x + 1, y + 1, 'D') // wet sheen
  g.rect(x + 1, y + 5, 2, 2, 'O') // heel
}
export const MUD = [
  paint(16, 16, (g) => {
    shoe(g, 3, 1)
    shoe(g, 9, 8)
    for (const [x, y] of [[8, 3], [2, 11], [13, 4], [6, 14]]) g.px(x, y, 'D')
  }),
  paint(16, 16, (g) => {
    shoe(g, 9, 0)
    shoe(g, 3, 7)
    for (const [x, y] of [[2, 3], [12, 12], [7, 5], [14, 9]]) g.px(x, y, 'D')
  }),
]

// Attention bubble with a water drop (thirsty clerk, plant that needs water).
export const DROP_BUBBLE = paint(11, 12, (g) => {
  g.box(0, 0, 11, 10, 'w')
  g.px(0, 0, '.')
  g.px(10, 0, '.')
  g.px(0, 9, '.')
  g.px(10, 9, '.')
  g.rect(4, 9, 3, 1, 'w')
  g.px(5, 10, 'w')
  g.px(4, 10, 'k')
  g.px(6, 10, 'k')
  g.px(5, 11, 'k')
  // the drop
  g.px(5, 2, 'b')
  g.rect(4, 3, 3, 2, 'b')
  g.rect(3, 5, 5, 2, 'b')
  g.rect(4, 7, 3, 1, 'B')
  g.px(4, 5, 'c')
})

// Watering can, tipped to pour: the spout points down to the left (its tip is at 0, 9).
export const WATERING_CAN = paint(14, 11, (g) => {
  g.box(8, 0, 5, 4, 'V', 'k') // handle
  g.rect(9, 1, 3, 2, '.')
  g.box(5, 2, 8, 7, 'v', 'k')
  g.hline(6, 3, 6, 'x')
  g.line(5, 5, 1, 8, 'k') // spout, tipped down
  g.line(5, 6, 1, 9, 'V')
  g.line(5, 7, 2, 10, 'k')
  g.px(0, 8, 'k')
  g.px(0, 9, 'V')
  g.px(1, 10, 'k')
})

// The clerk's little cup of water.
export const CUP = paint(4, 5, (g) => {
  g.box(0, 0, 4, 5, 'w', 'k')
  g.hline(1, 1, 2, 'c')
})

// Sparkle after cleaning or watering, two frames.
export const SPARKLE = [
  paint(7, 7, (g) => {
    g.vline(3, 1, 5, 'w')
    g.hline(1, 3, 5, 'w')
    g.px(3, 3, 'y')
  }),
  paint(7, 7, (g) => {
    g.vline(3, 0, 7, 'y')
    g.hline(0, 3, 7, 'y')
    g.px(3, 3, 'w')
    for (const [x, y] of [[1, 1], [5, 1], [1, 5], [5, 5]]) g.px(x, y, 'w')
  }),
]

// ---- Sidewalk sign ("rótulo" de caballete): two boards opening into an A, half a person tall.
// No letters fit at this size: a colored band, lines that suggest text and a little copier.
const signFace = (g, x, y, w, h) => {
  g.box(x, y, w, h, 'w', 'k')
  g.rect(x + 1, y + 1, w - 2, 3, 'r') // header band
  for (let i = 0; i < 3; i++) g.hline(x + 2, y + 6 + i * 2, w - 4 - (i % 2) * 2, 'B') // "text"
  g.rect(x + 2, y + h - 5, 4, 3, 'G') // tiny copier
  g.hline(x + 2, y + h - 5, 4, 'K')
}

// Folded and leaning on the wall, inside the shop by the door.
export const SIGN_FOLDED = paint(12, 18, (g) => {
  g.rect(9, 1, 2, 16, 'g') // the back board's edge, behind
  signFace(g, 1, 0, 9, 16)
  g.hline(2, 16, 9, 'k')
  g.hline(1, 17, 10, 'Q') // shadow on the floor
})

// Where it stands when it's outside: nothing left but a faint mark on the floor.
export const SIGN_SPOT = paint(12, 18, (g) => g.hline(2, 17, 8, 'F'))

// Open on the sidewalk (street view, 3/4): the back board peeks over the front one, feet apart.
export const SIGN_OPEN = paint(14, 20, (g) => {
  g.box(2, 0, 10, 6, 'G', 'k') // back board's top, behind the hinge
  g.hline(3, 1, 8, 'g')
  signFace(g, 1, 3, 12, 15)
  g.px(1, 18, 'k') // front feet
  g.px(12, 18, 'k')
  g.hline(1, 19, 12, 'N') // shadow
})

// Reminder bubble with a little sign: take it out!
export const SIGN_BUBBLE = paint(11, 12, (g) => {
  g.box(0, 0, 11, 10, 'w')
  for (const [x, y] of [[0, 0], [10, 0], [0, 9], [10, 9]]) g.px(x, y, '.')
  g.rect(4, 9, 3, 1, 'w')
  g.px(5, 10, 'w')
  g.px(4, 10, 'k')
  g.px(6, 10, 'k')
  g.px(5, 11, 'k')
  g.box(3, 2, 5, 6, 'w', 'k')
  g.hline(4, 3, 3, 'r')
  g.hline(4, 5, 3, 'B')
  g.px(3, 8, 'k')
  g.px(7, 8, 'k')
})

// The folded sign in the clerk's hands.
export const SIGN_CARRIED = SIGN_FOLDED
