// Decorations, in 3/4 like the rest of the shop: standing fan (spinning), aluminum trash can,
// palm in a big pot and a magazine rack. The plant, cooler, bench and mop live in props/chores.
import { paint } from '../engine/sprite.js'
import { PLANT_STAGES, COOLER, BENCH } from './props.js'
import { MOP_IN_BUCKET, BUCKET } from './chores.js'

function ellipse(g, cx, cy, rx, ry, c) {
  for (let y = -ry; y <= ry; y++)
    for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx + 0.3) + (y * y) / (ry * ry + 0.3) <= 1) g.px(cx + x, cy + y, c)
}

// Standing fan: round base on the floor, pole, and the cage facing us with the blades turning.
const fan = (frame) =>
  paint(16, 30, (g) => {
    ellipse(g, 8, 27, 6, 2, 'k')
    ellipse(g, 8, 27, 5, 1, 'g')
    g.rect(7, 13, 2, 14, 'G')
    g.vline(8, 13, 14, 'g')
    // cage
    ellipse(g, 8, 7, 7, 7, 'k')
    ellipse(g, 8, 7, 6, 6, 'c')
    // three blades, turned a bit each frame
    for (let b = 0; b < 3; b++) {
      const a = (b * 2 * Math.PI) / 3 + (frame * Math.PI) / 4.5
      for (let r = 1; r <= 5; r++) {
        g.px(8 + Math.round(Math.cos(a) * r), 7 + Math.round(Math.sin(a) * r), 'w')
        g.px(8 + Math.round(Math.cos(a + 0.35) * r * 0.9), 7 + Math.round(Math.sin(a + 0.35) * r * 0.9), 'G')
      }
    }
    // cage wires and the hub
    for (const r of [3, 6]) for (let t = 0; t < 24; t++) if (t % 3 === 0) g.px(8 + Math.round(Math.cos(t / 3.8) * r), 7 + Math.round(Math.sin(t / 3.8) * r), 'g')
    g.rect(7, 6, 3, 3, 'K')
    g.px(8, 7, 'G')
  })
export const FAN = [0, 1, 2].map(fan)

// Aluminum trash can with a lid (its round top seen from above) and ribs.
export const TRASH_CAN = paint(16, 22, (g) => {
  g.box(3, 5, 10, 17, 'G')
  for (const x of [5, 8, 11]) g.vline(x, 7, 13, 'g')
  g.vline(4, 7, 13, 'w')
  g.hline(3, 19, 10, 'g')
  ellipse(g, 8, 5, 6, 3, 'k')
  ellipse(g, 8, 5, 5, 2, 'G')
  ellipse(g, 8, 4, 3, 1, 'w')
  g.rect(6, 1, 4, 2, 'k') // handle
  g.rect(7, 1, 2, 1, 'G')
})

// Palm in a big clay pot: a short trunk and long arching fronds.
export const PALM = paint(16, 32, (g) => {
  // pot
  for (let y = 24; y < 31; y++) {
    const rx = 6 - Math.floor((y - 24) / 3)
    g.hline(8 - rx, y, rx * 2 + 1, 'o')
    g.px(8 + rx, y, 'O')
    g.px(8 - rx - 1, y, 'k')
    g.px(8 + rx + 1, y, 'k')
  }
  g.hline(4, 31, 9, 'k')
  ellipse(g, 8, 23, 7, 2, 'k')
  ellipse(g, 8, 23, 6, 1, 'l')
  ellipse(g, 8, 23, 4, 0, 'D')
  // trunk
  g.rect(7, 12, 3, 11, 'O')
  for (let y = 13; y < 22; y += 2) g.hline(7, y, 3, 'D')
  // fronds: arcs from the top of the trunk, with leaflets
  const fronds = [[-1, -1, 7], [1, -1, 7], [-1, 0.2, 7], [1, 0.2, 7], [0, -1, 5]]
  for (const [dx, lift, len] of fronds) {
    for (let i = 0; i <= len; i++) {
      const x = 8 + Math.round(dx * i)
      const y = 11 + Math.round(lift * i * 0.9 + (i * i) / 9)
      g.px(x, y, 'V')
      if (i > 1 && i % 2 === 0) {
        g.px(x, y + 1, 'v')
        if (dx !== 0) g.px(x, y - 1, 'x')
        else {
          g.px(x - 1, y, 'v')
          g.px(x + 1, y, 'v')
        }
      }
    }
  }
})

// Magazine rack: wooden frame, slanted slots with colorful covers sticking up.
export const MAGAZINE_RACK = paint(16, 22, (g) => {
  g.box(1, 8, 14, 14, 'o')
  g.hline(2, 9, 12, 'l')
  for (const y of [13, 17]) g.hline(2, y, 12, 'O')
  // magazines in two rows (tops seen from above, a bit of cover in front)
  const covers = [['r', 'w'], ['b', 'y'], ['v', 'w'], ['P', 'b'], ['y', 'r']]
  covers.forEach(([c, t], i) => {
    const x = 2 + i * 3 - (i > 2 ? 0 : 0)
    g.rect(x, 2 + (i % 2), 3, 7, c)
    g.hline(x, 3 + (i % 2), 3, t)
    g.px(x, 2 + (i % 2), 'k')
  })
  for (const [x, c] of [[3, 'w'], [7, 'c'], [11, 'u']]) g.rect(x, 10, 3, 3, c) // second row
  g.box(1, 8, 14, 1, 'k')
})

// Mata de sábila (aloe) in a clay pot, a red ribbon tied on it for good luck, as in many
// Honduran shops.
// The aloe's leaves, drawn by hand: thick, fleshy and pointy, lit from the top left.
const ALOE_LEAVES = [
  '.......V........',
  '..V....vV....V..',
  '..vV...vV...vV..',
  '...vV..vx..vV...',
  'V..vxV.vx.VvV..V',
  'vV..vvVvxVvv..Vv',
  '.vV..vvxvvv..Vv.',
  '..vxV.vxvv.Vvv..',
  '...vvvvxvvvvv...',
  '....vvvvvvvv....',
  '.....vvvvvv.....',
  '......rrrr......',
]
export const ALOE = paint(16, 24, (g) => {
  g.stamp(ALOE_LEAVES, 0, 3)
  g.px(10, 14, 'R') // the ribbon's knot
  // pot
  g.box(3, 15, 10, 9, 'o')
  g.rect(4, 16, 8, 2, 'l')
  g.hline(3, 15, 10, 'k')
  g.rect(4, 22, 8, 1, 'O')
})

// Fish tank on a little wooden stand, water, gravel, a plant and fish swimming (two frames).
const tank = (frame) =>
  paint(16, 26, (g) => {
    // stand
    g.box(1, 16, 14, 10, 'O')
    g.rect(2, 17, 12, 3, 'o')
    g.rect(3, 21, 4, 4, 'o')
    g.rect(9, 21, 4, 4, 'o')
    // glass, water, gravel
    g.box(0, 3, 16, 14, 'c', 'k')
    g.rect(1, 4, 14, 1, 'w') // the water's top seen through the glass
    g.rect(1, 5, 14, 10, 'C')
    g.rect(1, 14, 14, 2, 'l')
    for (const x of [2, 5, 9, 12]) g.px(x, 14, 'd')
    g.vline(3, 8, 6, 'v') // plant
    g.vline(4, 10, 4, 'V')
    g.px(2, 9, 'v')
    // fish
    const fx = frame ? [9, 5] : [7, 8]
    g.rect(fx[0], 7, 3, 2, 'o')
    g.px(fx[0] + (frame ? 3 : -1), 7, 'O') // tail
    g.px(fx[0] + (frame ? 0 : 2), 7, 'k') // eye
    g.rect(fx[1], 11, 2, 1, 'y')
    g.px(fx[1] + (frame ? -1 : 2), 11, 'Y')
    // a bubble
    g.px(12, frame ? 6 : 9, 'w')
    // the lid
    g.box(0, 2, 16, 2, 'K')
  })
export const FISH_TANK = [tank(0), tank(1)]

// A glass jar of bobaloos (round bubblegum in colors) on a small stand, its lid on top.
export const GUM_JAR = paint(14, 24, (g) => {
  // stand
  g.box(4, 17, 6, 7, 'K')
  g.rect(3, 22, 8, 2, 'k')
  // jar
  g.box(1, 4, 12, 13, 'c', 'k')
  const balls = ['r', 'y', 'b', 'v', 'i', 'w', 'E']
  let n = 0
  for (let y = 15; y >= 7; y -= 2)
    for (let x = 2 + (((y - 1) / 2) % 2); x < 12; x += 2) {
      g.px(x, y, balls[n % balls.length])
      g.px(x, y - 1, balls[n % balls.length])
      n += 3
    }
  g.vline(2, 5, 3, 'w') // shine
  // lid
  g.box(2, 2, 10, 3, 'r')
  g.rect(5, 0, 4, 2, 'R')
})

// Honduras' flag on its pole (a stand on the floor): three equal stripes, turquoise blue, white,
// turquoise blue, and five stars of the same blue in the white one, in an X.
export const FLAG = paint(18, 32, (g) => {
  // base and pole
  g.box(1, 28, 6, 4, 'O')
  g.rect(2, 29, 4, 1, 'o')
  g.vline(3, 1, 28, 'G')
  g.vline(4, 1, 28, 'g')
  g.rect(3, 0, 2, 1, 'y') // the tip
  // the flag, hanging from the top of the pole with a soft wave
  for (let x = 0; x < 13; x++) {
    const dy = Math.round(Math.sin(x / 3) * 0.6)
    const x0 = 5 + x
    for (let y = 0; y < 9; y++) g.px(x0, 2 + y + dy, y < 3 ? '1' : y < 6 ? 'w' : '1')
    g.px(x0, 11 + dy, x === 12 ? 'k' : '2') // shade under it
  }
  // five stars in an X (one pixel each at this size), on the white stripe
  for (const [x, y] of [[9, 5], [13, 5], [11, 6], [9, 7], [13, 7]]) g.px(x, y + Math.round(Math.sin((x - 5) / 3) * 0.6), '1')
  g.vline(5, 2, 9, 'k') // the edge by the pole
})

export const DECOR_SPRITES = { garrafon: COOLER, banca: BENCH, basurero: TRASH_CAN, palmera: PALM, revistero: MAGAZINE_RACK, sabila: ALOE, bobaloos: GUM_JAR, bandera: FLAG }

// The plant changes with its days without water; the mop leaves only its bucket when held;
// the fan spins (not in a power cut: setPowerOff).
export function decorSprite(type, entry) {
  if (type === 'planta') {
    const d = entry?.days ?? 0
    return PLANT_STAGES[d >= 7 ? 'dead' : d >= 4 ? 'brown' : d >= 2 ? 'yellow' : 'green']
  }
  if (type === 'trapeador') return entry?.held ? BUCKET : MOP_IN_BUCKET
  if (type === 'ventilador') return FAN[powerOff ? 0 : Math.floor(globalThis.performance?.now?.() / 70) % 3 || 0]
  if (type === 'pecera') return FISH_TANK[Math.floor(globalThis.performance?.now?.() / 600) % 2 || 0] // the fish swim
  return DECOR_SPRITES[type]
}

// A power cut: the standing fan stops (game.js sets it).
let powerOff = false
export const setPowerOff = (off) => (powerOff = off)
