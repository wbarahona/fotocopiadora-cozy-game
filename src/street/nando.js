// Nando, the inventor nobody believes (PLAN-historia.md), lives in a tent (the user's art,
// art-src/cat/misc.png) between the palm and the big tree on the vacant lots
// and roams them like the cat: by his tent, under the mango tree, by the bushes, near the bus stop.
// He never crosses the street. Tap him: a line about his invento. At night he stays by the tent.
// Hidden while he's visiting the shop (and, later in the story, gone with the tent).
// In pouring rain (a lluvia or a tormenta) he goes into his tent: only his eyes show in its dark
// entrance, blinking; tap the tent and he answers from inside.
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
const STORM_LINES = ['¡Qué aguacero!', 'Aquí estoy, bien sequito.', 'Esperando que escampe...', 'El agua también es energía, ¿sabía?']
// His eyes in the tent's dark entrance (tent pixels, each 1×2), and how wide the tent is for taps.
const EYES = [{ x: 15, y: 24 }, { x: 18, y: 24 }]
const TENT_W = 52, TENT_H = 41
const LINES = ['¡Un día de estos, va a ver!', 'La matemática no miente.', 'Me falta un tornillito nada más...', '¿Usted cree en los inventos?', 'El Disparador va a funcionar.']

// storm(): pouring rain (he waits it out in the tent).
export function createNando({ hours, storm = () => false }) {
  const world = { isBlocked: (x, y) => !(AREA.rows.includes(y) && x >= AREA.x0 && x <= AREA.x1) }
  const nando = createCharacter({ look: CHARACTERS.nando.look, ...SPOTS[0], facing: 'down', world, stepTime: 0.6 })
  let spot = SPOTS[0]
  let wait = 3 + Math.random() * 5
  let inside = false // in the tent (a storm)
  let blinkIn = 2, blink = 0, lookIn = 3, look = 0

  function update(dt) {
    nando.update(dt)
    if (inside) {
      if ((blinkIn -= dt) <= 0) {
        blinkIn = 2 + Math.random() * 3
        blink = 0.15
      }
      blink -= dt
      if ((lookIn -= dt) <= 0) {
        lookIn = 2 + Math.random() * 4
        look = [-1, 0, 0, 1][Math.floor(Math.random() * 4)] // a glance to one side
      }
      if (!storm()) {
        inside = false
        wait = 2 + Math.random() * 3
      }
      return
    }
    if (nando.busy) return
    if (storm()) {
      if (spot.tent) {
        inside = true
        return
      }
      return walkTo(SPOTS[0])
    }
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
    if (inside) {
      if (wx < TENT_AT.x || wx >= TENT_AT.x + TENT_W || wy < TENT_AT.y || wy >= TENT_AT.y + TENT_H) return false
      nando.say(STORM_LINES[Math.floor(Math.random() * STORM_LINES.length)], 2.5)
      return true
    }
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
    draw: (ctx, cam) => !inside && nando.draw(ctx, cam),
    drawBubble: (ctx, cam, width) => nando.drawBubble(ctx, cam, width),
    drawTent: (ctx, cam) => drawSprite(ctx, TENT, cam.x + TENT_AT.x, cam.y + TENT_AT.y, MISC_PALETTE),
    // His eyes in the dark entrance while he's inside (street.js draws them after the lighting,
    // so they shine under the storm's dark sky and at night).
    drawEyes(ctx, cam, color = '#fff6d0') {
      if (!inside || blink > 0) return
      ctx.fillStyle = color
      for (const e of EYES) ctx.fillRect(cam.x + TENT_AT.x + e.x + look, cam.y + TENT_AT.y + e.y, 1, 2)
    },
  }
}
