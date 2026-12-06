// Nando, the inventor nobody believes (PLAN-historia.md), lives in a small tent on the vacant lots
// and roams them like the cat: by his tent, under the mango tree, by the bushes, near the bus stop.
// He never crosses the street. Tap him: a line about his invento. At night he stays by the tent.
// Hidden while he's visiting the shop (and, later in the story, gone with the tent).
import { createCharacter } from '../entities/character.js'
import { paint, drawSprite } from '../engine/sprite.js'
import { CHARACTERS } from '../data/story/characters.js'

const T = 16
// Tiles he walks: the front of the lots (row 5) and the sidewalk in front of them (row 6).
const AREA = { x0: 5, x1: 16, rows: [5, 6] }
const SPOTS = [
  { x: 13, y: 5, face: 'left', tent: true }, // beside his tent
  { x: 6, y: 5, face: 'down' }, // under the mango tree
  { x: 15, y: 5, face: 'left' }, // by the bushes
  { x: 8, y: 6, face: 'right' }, // near the bus stop sign
]
export const TENT_AT = { x: 9 * T + 38, y: 5 * T - 17 } // its top-left: the right side of the middle lot, clear of the sign
const LINES = ['¡Un día de estos, va a ver!', 'La matemática no miente.', 'Me falta un tornillito nada más...', '¿Usted cree en los inventos?', 'El Disparador va a funcionar.']

// A small camping tent: a blue A-frame with a dark opening, a pole and two pegs.
export const TENT = paint(24, 15, (g) => {
  for (let y = 0; y < 13; y++) {
    const half = Math.round(((y + 1) * 11) / 13)
    g.hline(12 - half, y + 1, half * 2, y < 2 ? 'B' : 'b')
    g.hline(12, y + 1, half, 'B') // the shaded side
    g.px(12 - half, y + 1, 'k')
    g.px(12 + half - 1, y + 1, 'k')
  }
  for (let y = 6; y < 14; y++) {
    const half = Math.round(((y - 5) * 4) / 8)
    g.hline(12 - half, y, half * 2, 'k') // the opening
  }
  g.vline(12, 0, 2, 'O') // pole
  g.hline(0, 14, 24, 'D') // the dirt it sits on
  g.px(0, 13, 'g')
  g.px(23, 13, 'g')
})

export function createNando({ hours }) {
  const world = { isBlocked: (x, y) => !(AREA.rows.includes(y) && x >= AREA.x0 && x <= AREA.x1) }
  const nando = createCharacter({ look: CHARACTERS.nando.look, ...SPOTS[0], facing: 'down', world, stepTime: 0.6 })
  let spot = SPOTS[0]
  let wait = 3 + Math.random() * 5

  function update(dt) {
    nando.update(dt)
    if (nando.busy) return
    const night = hours() >= 18
    if (night && !spot.tent) return walkTo(SPOTS[0])
    if (night || (wait -= dt) > 0) return
    walkTo(SPOTS.filter((s) => s !== spot)[Math.floor(Math.random() * (SPOTS.length - 1))])
  }

  function walkTo(next) {
    spot = next
    wait = 5 + Math.random() * 8
    nando.goTo([next], () => nando.face(next.face))
  }

  // A tap anywhere on him: a line. Returns whether it was him.
  function tap(wx, wy) {
    const { px, py } = nando.pixel()
    if (wx < px || wx >= px + T || wy < py - T || wy >= py + T) return false
    nando.say(LINES[Math.floor(Math.random() * LINES.length)], 2.5)
    return true
  }

  return {
    update,
    tap,
    get y() {
      return nando.pixel().py + T
    },
    draw: (ctx, cam) => nando.draw(ctx, cam),
    drawBubble: (ctx, cam, width) => nando.drawBubble(ctx, cam, width),
    drawTent: (ctx, cam) => drawSprite(ctx, TENT, cam.x + TENT_AT.x, cam.y + TENT_AT.y),
  }
}
