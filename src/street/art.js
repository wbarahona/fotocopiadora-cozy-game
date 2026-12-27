// Street view art (bird's-eye 3/4, like the shop). Lots are 64×96 (4×6 tiles).
import { paint, flipX } from '../engine/sprite.js'
import { textSprite, textBlock } from '../engine/text.js'
import { DEFAULT_SHOP_NAME, streetLines } from '../shopName.js'
import { STICKERS } from '../art/recargas.js'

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

const roofConcrete = (g, h) => {
  g.box(0, 0, 64, h, 'q')
  g.rect(1, 1, 62, 2, 'Q')
  for (const [x, y] of [[40, 14], [20, 30], [50, 40], [10, 44]]) g.rect(x, y, 3, 2, 'Q')
}

// The copier shop: sign, single door and a barred window on each side.
// The shop's name sign over the door: white board with a red stripe on top, one line of text or
// two (then it grows up over the top of the facade). Its bottom stays above the windows.
// Returns the board and where it goes on the lot: { grid, x, y, w, h }.
const SIGN_BOTTOM = 72
const boards = new Map()
export function streetBoard(name) {
  if (boards.has(name)) return boards.get(name)
  const text = textBlock(streetLines(name) ?? [DEFAULT_SHOP_NAME], 'B')
  const w = 58, h = text.length + 5
  const grid = paint(w, h, (g) => {
    g.box(0, 0, w, h, 'w')
    g.hline(1, 1, w - 2, 'r')
    g.stamp(text, Math.floor((w - text[0].length) / 2), 3)
  })
  const board = { grid, x: 3, y: SIGN_BOTTOM - h, w, h }
  boards.set(name, board)
  return board
}

// day: open, glass windows; night: open, lit inside; closed: door shut, dark.
// shut: the door closed but the windows as they are (the clerk is out to eat).
// carriers: the recargas stickers by the door (one per carrier's phone the shop has).
const shopFront = (state, shut = state === 'closed', name = DEFAULT_SHOP_NAME, carriers = []) =>
  paint(64, 96, (g) => {
    roofConcrete(g, 58)
    g.box(0, 57, 64, 39, 'm')
    g.rect(1, 92, 62, 3, 'M')
    const board = streetBoard(name)
    g.stamp(board.grid, board.x, board.y)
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
    if (shut) {
      g.box(25, 76, 14, 20, 'O')
      g.rect(27, 78, 10, 7, 'D')
      g.rect(27, 87, 10, 7, 'D')
      g.px(36, 86, 'y')
    } else {
      g.box(25, 76, 14, 20, state === 'night' ? 'W' : 'K')
      g.rect(26, 91, 12, 4, 'f')
      g.rect(25, 76, 3, 20, 'O') // door leaf, open
    }
    // Recargas stickers on the wall beside the door: Tigro on the left, Clarito on the right.
    for (const c of carriers) g.stamp(STICKERS[c], c === 'tigro' ? 18 : 39, 79)
  })
// The shop's front for a state ('day' | 'night' | 'closed'), door shut or not, with its name.
const fronts = new Map()
export function shopFrontArt(state, shut, name, carriers = []) {
  const key = `${state}:${shut}:${name}:${carriers.join(',')}`
  if (!fronts.has(key)) fronts.set(key, shopFront(state, shut, name, carriers))
  return fronts.get(key)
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

// The vacant lots: grass and the back wall here; their trees, bushes and stumps are the user's
// greenery sprites (src/art/greenery.js, own palette), placed by LOT_PLANTS and drawn on top.
export const LOT_MANGO = paint(64, 96, (g) => {
  lotBase(g)
  g.rect(10, 84, 12, 6, 'd')
})

export const LOT_SALE = paint(64, 96, (g) => {
  lotBase(g)
  g.rect(12, 66, 2, 22, 'O')
  g.rect(50, 66, 2, 22, 'O')
})
// The board goes over the plants (the palm's shadow falls behind it): drawn at (3, 44) in the lot.
export const SALE_SIGN = paint(58, 24, (g) => {
  g.box(0, 0, 58, 24, 'w')
  g.hline(1, 1, 56, 'r')
  const a = textSprite('Se vende', 'r', { trim: true })
  g.stamp(a, 29 - Math.floor(a[0].length / 2), 4)
  const b = textSprite('9921-4836', 'k', { trim: true })
  g.stamp(b, 29 - Math.floor(b[0].length / 2), 14)
})

export const LOT_BUSHES = paint(64, 96, (g) => {
  lotBase(g)
  for (let y = 74; y < 96; y += 2) g.rect(30 + ((y / 2) % 2), y, 4, 2, 'd') // dirt path to the big tree
})

// Mangoes on the mango tree, ripe and green, hanging from the leaves (x, y inside the tree).
const MANGOES = [
  ['mango', 13, 22], ['mango', 31, 30], ['mango', 45, 18], ['mango', 19, 37], ['mango', 40, 38],
  ['mangoGreen', 25, 12], ['mangoGreen', 7, 30], ['mangoGreen', 47, 30], ['mangoGreen', 36, 7], ['mangoGreen', 28, 39],
]
const at = (list, dx, dy) => list.map(([s, x, y]) => [s, x + dx, y + dy])

// What grows on each vacant lot, back to front: [sprite in greenery.js, x, y] inside the lot.
export const LOT_PLANTS = {
  mango: [['roundTree', 4, 14], ...at(MANGOES, 4, 14), ['mango', 12, 83], ['mango', 17, 85]], // two fell on the dirt
  sale: [['stump', 0, 8], ['palm', 28, 0], ['sprout', 4, 78], ['log', 18, 76], ['tinyA', 54, 88]],
  bushes: [['leafyTree', 3, 2], ['stumpSmall', 46, 72], ['fern', 0, 72], ['topiary', 14, 78], ['bush', 36, 80], ['seedling', 50, 86]],
}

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

// Houses across the street (seen from behind): yard with rejas, then the roof and the back wall.
// Roofs are zinc sheets "a dos aguas" (two slopes, ridge toward the street, triangular gable on
// the back wall), new or rusty; one house has a bare slab with an unfinished second floor:
// half-built columns with rebar sticking up, blocks and sand (TBD).
const RIDGE = 32
const ROOF_TOP = (x) => 22 + Math.round((Math.abs(x - RIDGE) * 6) / 32) // far end: peak at the ridge
const EAVE = (x) => 70 + Math.round((Math.abs(x - RIDGE) * 10) / 32) // near end: gable over the wall

function zincRoof(g, rusty, wall, shade) {
  for (let x = 0; x < 64; x++) {
    const left = x < RIDGE
    for (let y = ROOF_TOP(x); y <= EAVE(x); y++) {
      // corrugation runs down each slope: lines every 3 px; the left slope gets the light
      const line = (y - ROOF_TOP(x)) % 3 === 0
      g.px(x, y, left ? (line ? 'Z' : 'z') : line ? 'g' : 'Z')
    }
    g.px(x, ROOF_TOP(x), 'k')
    g.px(x, EAVE(x), 'k') // eave
    // triangular gable: the back wall reaches up to the eave
    for (let y = EAVE(x) + 1; y < 81; y++) g.px(x, y, wall)
  }
  if (rusty)
    for (const [x, y, w, h] of [[6, 34, 6, 4], [14, 52, 5, 3], [40, 30, 7, 5], [50, 56, 6, 4], [24, 62, 4, 3]])
      for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if ((xx * 3 + yy * 5) % 4) g.px(xx, yy, xx < RIDGE ? 'd' : 'D')
  g.vline(RIDGE - 1, ROOF_TOP(RIDGE - 1), EAVE(RIDGE) - ROOF_TOP(RIDGE) + 1, 'G') // ridge cap
  g.vline(RIDGE, ROOF_TOP(RIDGE), EAVE(RIDGE) - ROOF_TOP(RIDGE) + 1, 'g')
  g.vline(0, ROOF_TOP(0), EAVE(0) - ROOF_TOP(0), 'k')
  g.vline(63, ROOF_TOP(63), EAVE(63) - ROOF_TOP(63), 'k')
  g.hline(RIDGE - 3, EAVE(RIDGE) + 4, 6, shade) // small vent in the gable
}

// Bare slab with an unfinished second floor.
function slabRoof(g) {
  g.box(0, 26, 64, 56, 'q')
  g.rect(1, 78, 62, 3, 'Q') // slab edge
  for (const [x, y] of [[12, 40], [44, 58], [30, 34]]) g.rect(x, y, 3, 2, 'Q') // stains
  // half-built columns: concrete stubs with rusty rebar sticking up
  for (const [x, y] of [[3, 34], [29, 34], [56, 34], [3, 66], [56, 66]]) {
    g.box(x, y, 5, 7, 'Q')
    g.rect(x + 1, y + 1, 3, 2, 'G') // top face
    for (const [dx, h] of [[0, 6], [2, 8], [4, 5]]) {
      g.vline(x + dx, y - h, h, 'D')
      g.px(x + dx, y - h, 'O')
    }
    g.px(x + 5, y - 8, 'D') // a bent one
  }
  // pile of concrete blocks and a little sand heap
  for (const [x, y] of [[36, 62], [41, 62], [38, 58]]) {
    g.box(x, y, 5, 4, 'g')
    g.px(x + 2, y + 1, 'K')
  }
  for (let r = 0; r < 4; r++) g.hline(18 - r * 2, 70 + r, 6 + r * 4, r === 0 ? 'u' : 'l')
}

// Brick wall face: courses 2 px tall with mortar lines, joints staggered every other course.
function bricks(g, x, y, w, h) {
  g.rect(x, y, w, h, 'o') // terracotta
  for (let yy = y; yy < y + h; yy++) {
    const course = Math.floor((yy - y) / 2)
    if ((yy - y) % 2 === 1) g.hline(x, yy, w, 'Q') // grey mortar under each course
    else for (let xx = x + (course % 2 ? 2 : 0); xx < x + w; xx += 4) g.px(xx, yy, 'Q') // vertical joints
  }
}

// A barred gate (seen from the yard side): frame, bars, the street showing through.
function barredGate(g, x, y, w, h, leaves = 1) {
  g.rect(x, y, w, h, 'Q')
  g.box(x, y, w, h, 'Q', 'k')
  for (let bx = x + 2; bx < x + w - 1; bx += 2) g.vline(bx, y + 1, h - 2, 'k')
  g.hline(x, y + Math.floor(h / 2), w, 'k') // cross bar
  if (leaves === 2) g.vline(x + Math.floor(w / 2), y, h, 'k') // two-leaf car gate
  g.px(x + w - 3, y + Math.floor(h / 2) + 1, 'y') // lock
}

const house = (wall, shade, roof, lit) =>
  paint(64, 96, (g) => {
    g.rect(0, 0, 64, 30, 'q') // yard (also behind the roof's sloped top corners)
    g.rect(37, 8, 22, 22, 'Q') // driveway from the car gate
    g.rect(4, 10, 14, 13, 'v') // a bit of garden (its plant: HOUSE_PLANTS)
    // brick front wall along the sidewalk: cap on top, brick face, shadow on the yard
    g.hline(0, 0, 64, 'k')
    g.hline(0, 1, 64, 'E')
    bricks(g, 0, 2, 64, 6)
    g.hline(0, 8, 64, 'k')
    g.hline(0, 9, 64, 'Q')
    barredGate(g, 20, 1, 9, 8) // small gate for people
    barredGate(g, 36, 1, 24, 8, 2) // car gate
    // brick walls between the houses, down to the roof
    for (const x of [0, 61]) {
      g.rect(x, 0, 3, 30, 'k')
      g.vline(x + 1, 1, 28, 'E') // cap
      for (let y = 2; y < 30; y += 2) g.px(x + 1, y, 'o')
      g.vline(x + 2, 1, 28, 'o') // brick side
    }
    if (roof === 'losa') slabRoof(g)
    else zincRoof(g, roof === 'oxidado', wall, shade)
    // back wall with barred windows
    g.box(0, 81, 64, 15, wall)
    g.rect(1, 92, 62, 3, shade)
    for (const x of [8, 40]) {
      g.box(x, 83, 16, 9, 'k')
      g.rect(x + 1, 84, 14, 7, lit ? 'W' : 'C')
      for (let bx = x + 3; bx < x + 15; bx += 3) g.vline(bx, 84, 7, 'k')
    }
  })

// [wall, wall shade, roof: 'zinc' | 'oxidado' (rusty zinc) | 'losa' (unfinished slab)]
const HOUSE_LOOKS = [
  ['i', 'I', 'zinc'],
  ['T', 'U', 'oxidado'],
  ['j', 'J', 'losa'],
  ['E', 'L', 'zinc'],
  ['x', 'X', 'oxidado'],
]
// Just the roof and back wall (the yard above them see-through), drawn again over whoever walks in
// under the roof (Doña Marta going into her house: street/marta.js).
const roofOnly = (grid, roof) => grid.map((row, y) => [...row].map((c, x) => (y < (roof === 'losa' ? 26 : ROOF_TOP(x)) ? '.' : c)).join(''))
export const HOUSES = HOUSE_LOOKS.map(([w, s, r]) => {
  const day = house(w, s, r, false), night = house(w, s, r, true)
  return { day, night, roof: { day: roofOnly(day, r), night: roofOnly(night, r) } }
})
// What grows in each house's garden: [sprite in greenery.js, x, y] inside the house, one list per house.
export const HOUSE_PLANTS = [
  [['bush', 3, 8]],
  [['topiary', 3, 8]],
  [['sprout', 4, 10]], // the unfinished one
  [['seedling', 4, 11]],
  [['bush', 3, 8]],
]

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
