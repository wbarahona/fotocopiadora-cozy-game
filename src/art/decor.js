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

export const DECOR_SPRITES = { garrafon: COOLER, banca: BENCH, basurero: TRASH_CAN, palmera: PALM, revistero: MAGAZINE_RACK }

// The plant changes with its days without water; the mop leaves only its bucket when held;
// the fan spins.
export function decorSprite(type, entry) {
  if (type === 'planta') {
    const d = entry?.days ?? 0
    return PLANT_STAGES[d >= 7 ? 'dead' : d >= 4 ? 'brown' : d >= 2 ? 'yellow' : 'green']
  }
  if (type === 'trapeador') return entry?.held ? BUCKET : MOP_IN_BUCKET
  if (type === 'ventilador') return FAN[Math.floor(globalThis.performance?.now?.() / 70) % 3 || 0]
  return DECOR_SPRITES[type]
}
