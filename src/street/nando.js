// Nando, the inventor nobody believes (PLAN-historia.md), lives in a tent (the user's art,
// art-src/cat/misc.png) between the palm and the big tree on the vacant lots
// and roams them like the cat: by his tent, under the mango tree, by the bushes, near the bus stop.
// He never crosses the street. Tap him: a line about his invento. At night he stays by the tent.
// Hidden while he's visiting the shop (and, later in the story, gone with the tent).
import { createCharacter } from '../entities/character.js'
import { drawSprite } from '../engine/sprite.js'
import { tent as TENT, MISC_PALETTE } from '../art/misc.js' // the user's tent, in 3/4
import { CHARACTERS } from '../data/story/characters.js'

const T = 16
// Tiles he walks: the front of the lots (row 5) and the sidewalk in front of them (row 6).
const AREA = { x0: 5, x1: 16, rows: [5, 6] }
const SPOTS = [
  { x: 12, y: 5, face: 'down', tent: true }, // at his tent's door
  { x: 6, y: 5, face: 'down' }, // under the mango tree
  { x: 15, y: 5, face: 'left' }, // by the bushes
  { x: 8, y: 6, face: 'right' }, // near the bus stop sign
]
export const TENT_AT = { x: 12 * T + 2, y: 5 * T - 40 } // its top-left: between the palm and the big tree by Baleadas Tita
const LINES = ['¡Un día de estos, va a ver!', 'La matemática no miente.', 'Me falta un tornillito nada más...', '¿Usted cree en los inventos?', 'El Disparador va a funcionar.']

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
    drawTent: (ctx, cam) => drawSprite(ctx, TENT, cam.x + TENT_AT.x, cam.y + TENT_AT.y, MISC_PALETTE),
  }
}
