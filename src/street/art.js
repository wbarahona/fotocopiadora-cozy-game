// Street view art (bird's-eye 3/4, like the shop). Lots are 64×96 (4×6 tiles).
import { paint, flipX } from '../engine/sprite.js'
import { textSprite } from '../engine/text.js'

const T = 16

// ---- Ground tiles -------------------------------------------------------------

export const GRASS = paint(T, T, (g) => {
  g.rect(0, 0, T, T, 'v')
  for (const [x, y] of [[2, 3], [9, 1], [13, 9], [5, 11], [11, 14], [1, 8]]) {
    g.px(x, y, 'V')
    g.px(x + 1, y - 1, 'V')
  }
})

export const SIDEWALK = paint(T, T, (g) => {
  g.rect(0, 0, T, T, 'q')
  g.vline(15, 0, T, 'Q')
  g.px(6, 9, 'Q')
  g.px(7, 10, 'Q')
})

export const ROAD = paint(T, T, (g) => {
  g.rect(0, 0, T, T, 'a')
  for (const [x, y] of [[3, 2], [11, 6], [6, 12], [14, 13], [1, 9]]) g.px(x, y, 'A')
})

export const ROAD_PATCH = paint(T, T, (g) => {
  g.rect(0, 0, T, T, 'a')
  g.rect(3, 4, 9, 7, 'A')
  g.rect(4, 5, 7, 5, 'N')
})

// Curb: painted edge between sidewalk and road (top: road below it, bottom: road above it).
export const CURB_TOP = paint(T, 3, (g) => {
  g.rect(0, 0, T, 2, 'w')
  g.hline(0, 2, T, 'Q')
  g.rect(8, 0, 8, 2, 'y')
})
export const CURB_BOTTOM = paint(T, 3, (g) => {
  g.hline(0, 0, T, 'Q')
  g.rect(0, 1, T, 2, 'w')
  g.rect(8, 1, 8, 2, 'y')
})

// Speed bump ("túmulo") across one lane-pair of road, 8 wide.
export const TUMULO = paint(8, 48, (g) => {
  g.rect(0, 0, 8, 48, 'Y')
  for (let y = 0; y < 48; y += 8) g.rect(0, y, 8, 4, 'k')
  g.vline(0, 0, 48, 'N')
})

// ---- Lots ---------------------------------------------------------------------

const roofConcrete = (g, h, tank) => {
  g.box(0, 0, 64, h, 'q')
  g.rect(1, 1, 62, 2, 'Q')
  for (const [x, y] of [[40, 14], [20, 30], [50, 40], [10, 44]]) g.rect(x, y, 3, 2, 'Q')
  if (tank) {
    g.box(6, 6, 14, 14, 'K')
    g.rect(8, 8, 10, 3, 'N')
    g.hline(7, 18, 12, 'k')
  }
}

// The copier shop: sign, single door and a barred window on each side.
// day: open, glass windows; night: open, lit inside; closed: door shut, dark.
const shopFront = (state) =>
  paint(64, 96, (g) => {
    roofConcrete(g, 58, true)
    g.box(0, 57, 64, 39, 'm')
    g.rect(1, 92, 62, 3, 'M')
    g.box(3, 60, 58, 12, 'w')
    g.hline(4, 61, 56, 'r')
    const text = textSprite('Fotocopias', 'B', { trim: true })
    g.stamp(text, 32 - Math.floor(text[0].length / 2), 63)
    // windows with rejas
    const glass = state === 'night' ? 'W' : state === 'closed' ? 'N' : 'C'
    for (const x of [4, 46]) {
      g.box(x, 76, 14, 12, 'k')
      g.rect(x + 1, 77, 12, 10, glass)
      if (state === 'day') g.line(x + 2, 85, x + 6, 78, 'c')
      for (let bx = x + 3; bx < x + 13; bx += 3) g.vline(bx, 77, 10, 'k')
      g.hline(x, 88, 14, 'G')
    }
    // single door, reaching the sidewalk
    if (state === 'closed') {
      g.box(25, 76, 14, 20, 'O')
      g.rect(27, 78, 10, 7, 'D')
      g.rect(27, 87, 10, 7, 'D')
      g.px(36, 86, 'y')
    } else {
      g.box(25, 76, 14, 20, state === 'night' ? 'W' : 'K')
      g.rect(26, 91, 12, 4, 'f')
      g.rect(25, 76, 3, 20, 'O') // door leaf, open
    }
  })
export const SHOP = { day: shopFront('day'), night: shopFront('night'), closed: shopFront('closed') }

// Trees and bushes: irregular leaf clumps with a dark outline and a lit top-left.
function canopy(g, clumps, fruit = []) {
  const inside = new Set()
  for (const [cx, cy, r] of clumps)
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) inside.add(`${cx + x},${cy + y}`)
  const has = (x, y) => inside.has(`${x},${y}`)
  for (const key of inside) {
    const [x, y] = key.split(',').map(Number)
    const edge = !has(x + 1, y) || !has(x - 1, y) || !has(x, y + 1) || !has(x, y - 1)
    let c = 'v'
    if (edge) c = 'k'
    else if (!has(x - 2, y - 2)) c = 'x' // light from the top-left
    else if (!has(x + 2, y + 2) || (x * 7 + y * 13) % 11 === 0) c = 'V'
    g.px(x, y, c)
  }
  for (const [x, y] of fruit) {
    g.px(x, y, 'y')
    g.px(x + 1, y, 'Y')
  }
}

const lotBase = (g) => {
  g.rect(0, 0, 64, 96, 'v')
  for (let i = 0; i < 40; i++) {
    const x = (i * 37) % 62, y = (i * 53) % 94
    g.px(x, y, 'V')
    g.px(x + 1, y + 1, 'V')
  }
  g.rect(0, 0, 64, 6, 'Q') // back block wall
  g.hline(0, 0, 64, 'k')
  for (let x = 0; x < 64; x += 8) g.vline(x, 1, 5, 'q')
}

export const LOT_MANGO = paint(64, 96, (g) => {
  lotBase(g)
  // trunk and branches
  g.rect(29, 46, 5, 36, 'O')
  g.vline(29, 46, 36, 'k')
  g.vline(33, 46, 36, 'D')
  g.rect(27, 80, 9, 2, 'O')
  for (const [x1, y1] of [[18, 36], [44, 34], [31, 24]]) {
    g.line(31, 50, x1, y1, 'O')
    g.line(32, 50, x1 + 1, y1, 'O')
  }
  canopy(
    g,
    [[31, 28, 11], [19, 34, 8], [44, 32, 9], [24, 20, 8], [38, 18, 8], [31, 40, 7], [12, 40, 5], [51, 40, 5], [30, 12, 6]],
    [[22, 30], [36, 24], [42, 36], [27, 40], [33, 33], [16, 38]],
  )
  g.rect(10, 84, 12, 6, 'd')
})

export const LOT_SALE = paint(64, 96, (g) => {
  lotBase(g)
  g.rect(12, 66, 2, 22, 'O')
  g.rect(50, 66, 2, 22, 'O')
  g.box(3, 44, 58, 24, 'w')
  g.hline(4, 45, 56, 'r')
  const a = textSprite('Se vende', 'r', { trim: true })
  g.stamp(a, 32 - Math.floor(a[0].length / 2), 48)
  const b = textSprite('9921-4836', 'k', { trim: true })
  g.stamp(b, 32 - Math.floor(b[0].length / 2), 58)
  canopy(g, [[8, 84, 4], [12, 86, 3]])
  canopy(g, [[44, 20, 5], [49, 22, 4]])
  canopy(g, [[54, 78, 4], [50, 80, 3]])
})

export const LOT_BUSHES = paint(64, 96, (g) => {
  lotBase(g)
  for (let y = 40; y < 96; y += 2) g.rect(30 + ((y / 2) % 2), y, 4, 2, 'd') // dirt path
  canopy(g, [[12, 22, 6], [17, 25, 5], [8, 27, 4]])
  canopy(g, [[50, 30, 7], [44, 33, 5], [55, 35, 4]])
  canopy(g, [[16, 70, 5], [21, 72, 4]])
  canopy(g, [[52, 74, 5], [47, 76, 4]])
  canopy(g, [[36, 16, 4], [40, 18, 3]])
})

// "Baleadas Tita": small comedor with a zinc roof; its front starts right at the sidewalk.
const restaurant = (lit) =>
  paint(64, 96, (g) => {
    g.box(0, 0, 64, 59, 'z')
    for (let x = 3; x < 62; x += 4) g.vline(x, 1, 57, 'Z')
    g.box(0, 58, 64, 38, 'j')
    g.rect(1, 92, 62, 3, 'J')
    // two-line sign with room to breathe
    g.box(7, 60, 50, 20, 'r')
    g.hline(8, 61, 48, 'R')
    const a = textSprite('Baleadas', 'w', { trim: true })
    const b = textSprite('Tita', 'y', { bold: true, trim: true })
    g.stamp(a, 32 - Math.floor(a[0].length / 2), 62)
    g.stamp(b, 32 - Math.floor(b[0].length / 2), 71)
    g.box(4, 82, 28, 11, lit ? 'W' : 'K') // serving window
    g.hline(4, 92, 28, 'O')
    g.box(42, 80, 14, 16, 'O') // door, at the sidewalk
    g.rect(44, 82, 10, 6, 'D')
    g.rect(44, 89, 10, 6, 'D')
    g.px(53, 88, 'y')
  })
export const RESTAURANT = { day: restaurant(false), night: restaurant(true) }

// Houses across the street (seen from behind): yard with rejas, roof, back wall with windows.
const house = (wall, shade, roof, tank, lit) =>
  paint(64, 96, (g) => {
    g.rect(0, 0, 64, 24, 'q')
    g.rect(4, 8, 10, 10, 'v')
    g.disc(9, 12, 3, 'V')
    // reja fence along the sidewalk, gate in the middle
    g.hline(0, 1, 64, 'k')
    g.hline(0, 5, 64, 'k')
    for (let x = 0; x < 64; x += 3) g.vline(x, 1, 5, 'k')
    g.rect(26, 1, 12, 5, 'N')
    for (let x = 27; x < 38; x += 2) g.vline(x, 2, 3, shade)
    // roof
    if (roof === 'zinc') {
      g.box(0, 24, 64, 58, 'z')
      for (let x = 3; x < 62; x += 4) g.vline(x, 25, 56, 'Z')
    } else {
      g.box(0, 24, 64, 58, 'q')
      g.rect(1, 25, 62, 2, 'Q')
    }
    if (tank) {
      g.box(44, 30, 14, 14, 'K')
      g.rect(46, 32, 10, 3, 'N')
    }
    // back wall with barred windows
    g.box(0, 81, 64, 15, wall)
    g.rect(1, 92, 62, 3, shade)
    for (const x of [8, 40]) {
      g.box(x, 83, 16, 9, 'k')
      g.rect(x + 1, 84, 14, 7, lit ? 'W' : 'C')
      for (let bx = x + 3; bx < x + 15; bx += 3) g.vline(bx, 84, 7, 'k')
    }
  })

const HOUSE_LOOKS = [
  ['i', 'I', 'zinc', true],
  ['T', 'U', 'concrete', false],
  ['j', 'J', 'zinc', false],
  ['E', 'L', 'concrete', true],
  ['x', 'X', 'zinc', true],
]
export const HOUSES = HOUSE_LOOKS.map(([w, s, r, t]) => ({ day: house(w, s, r, t, false), night: house(w, s, r, t, true) }))

// ---- Street furniture -----------------------------------------------------------

// Concrete pole with a street lamp arm (lamp head at the top right; flipped for the left).
export const STREET_LAMP = {
  off: paint(14, 44, (g) => {
    g.rect(1, 4, 4, 40, 'q')
    g.vline(4, 4, 40, 'Q')
    g.hline(0, 6, 8, 'O') // cable crossarm
    g.hline(4, 2, 8, 'g') // lamp arm
    g.box(8, 0, 6, 4, 'g')
  }),
  on: paint(14, 44, (g) => {
    g.rect(1, 4, 4, 40, 'q')
    g.vline(4, 4, 40, 'Q')
    g.hline(0, 6, 8, 'O')
    g.hline(4, 2, 8, 'g')
    g.box(8, 0, 6, 4, 'g')
    g.rect(9, 2, 4, 2, 'W')
  }),
}

export const STREET_LAMP_UNLIT = { right: STREET_LAMP.off, left: flipX(STREET_LAMP.off) }
export const STREET_LAMP_LIT = { right: STREET_LAMP.on, left: flipX(STREET_LAMP.on) }

// Small blue bus-stop sign on a thin pole (white bus icon, no text).
export const BUS_SIGN = paint(11, 26, (g) => {
  g.rect(5, 10, 1, 16, 'g')
  g.box(0, 0, 11, 11, 'b')
  g.rect(2, 3, 7, 4, 'w') // bus body
  g.hline(3, 4, 5, 'b') // windows
  g.px(3, 4, 'w')
  g.px(5, 4, 'w')
  g.px(7, 4, 'w')
  g.px(3, 7, 'w') // wheels
  g.px(7, 7, 'w')
})

// ---- Vehicles (3/4 view: roof from above + the side facing the camera) ----------
// Drawn facing right; flipped for the other lane.

const car = (body, top, shade, extra) =>
  paint(28, 20, (g) => {
    g.box(0, 8, 28, 9, body) // side
    g.hline(1, 14, 26, shade)
    g.vline(13, 9, 5, shade) // door seams
    g.vline(19, 9, 5, shade)
    g.box(1, 4, 9, 6, top) // trunk lid
    g.box(18, 4, 10, 6, top) // hood
    g.box(8, 0, 12, 7, top) // roof
    g.rect(17, 1, 2, 5, 'C') // windshield
    g.rect(9, 1, 2, 5, 'C') // rear glass
    g.rect(9, 7, 9, 3, 'C') // side windows
    g.vline(13, 7, 3, body)
    g.rect(26, 10, 2, 2, 'W') // headlight
    g.rect(0, 10, 2, 2, 'r') // taillight
    for (const x of [6, 21]) {
      g.disc(x, 17, 2, 'N')
      g.px(x, 17, 'g')
    }
    extra?.(g)
  })

export const VEHICLES = {
  taxi: car('w', 'w', 'G', (g) => {
    g.rect(12, 0, 4, 2, 'y') // roof sign
    g.rect(14, 10, 4, 3, 'y') // door number
  }),
  carRed: car('r', 'p', 'R'),
  carBlue: car('b', 'c', 'B'),
  pickup: paint(30, 20, (g) => {
    g.box(0, 8, 30, 9, 'G')
    g.hline(1, 14, 28, 'g')
    g.box(1, 3, 16, 7, 'g') // open bed
    g.rect(3, 4, 12, 4, 'K')
    g.box(16, 0, 9, 8, 'G') // cab roof
    g.rect(23, 1, 2, 5, 'C')
    g.box(24, 4, 6, 6, 'G') // hood
    g.rect(17, 7, 6, 3, 'C')
    g.rect(28, 10, 2, 2, 'W')
    g.rect(0, 10, 2, 2, 'r')
    for (const x of [6, 23]) {
      g.disc(x, 17, 2, 'N')
      g.px(x, 17, 'g')
    }
  }),
  // Old US school bus, repainted, used as public transport.
  bus: paint(62, 28, (g) => {
    g.box(0, 8, 57, 16, 'y') // side
    g.box(55, 11, 7, 13, 'y') // hood side
    g.box(1, 0, 56, 10, 'y') // roof
    g.rect(2, 1, 54, 2, 'w')
    g.rect(12, 3, 6, 4, 'Y') // roof hatches
    g.rect(34, 3, 6, 4, 'Y')
    g.box(55, 7, 7, 6, 'y') // hood top
    for (let x = 3; x < 50; x += 7) g.box(x, 10, 6, 6, 'C')
    g.box(51, 10, 5, 6, 'C') // driver
    g.hline(1, 17, 60, 'r') // painted stripes
    g.hline(1, 18, 60, 'b')
    g.hline(1, 19, 60, 'v')
    g.rect(0, 21, 62, 2, 'k')
    g.rect(60, 14, 2, 2, 'W')
    g.rect(0, 13, 2, 2, 'r')
    for (const x of [10, 48]) {
      g.disc(x, 24, 3, 'N')
      g.px(x, 24, 'g')
    }
  }),
}
// Facing left (westbound lane).
export const VEHICLES_LEFT = Object.fromEntries(Object.entries(VEHICLES).map(([k, v]) => [k, flipX(v)]))
