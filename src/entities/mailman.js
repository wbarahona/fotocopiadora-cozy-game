// The cartero of HonduCorreo: brings tía Lidia's letters (data/story/letters.js). Walks in, stands
// at the rightmost spot in front of the glass cases and waits there, as long as it takes: until he's
// attended the clerk can't go eat and the shop can't close. Not a customer: no request, no ticket,
// doesn't count toward the customers at once. Light blue polo, cap and a shoulder bag.
import { createCharacter } from './character.js'
import { fill } from '../ui/draw.js'
import { FEET_Y } from '../art/characters/index.js'
import { TILE } from '../world/room.js'

export const MAIL_SPOT = { x: 8, y: 6, face: 'up' } // in front of vitrina-3's right half

export const mailmanLook = () => ({
  body: 'hombre',
  skin: 'triguena',
  hair: 'corto',
  hairColor: 'negro',
  top: 'polo',
  topColor: 'celeste',
  bottom: 'jeans',
  bottomColor: 'jeansOscuro',
  shoes: 'tenis',
  shoesColor: 'negro',
  extras: ['gorra'],
})

const WAIT_LINES = ['Aquí espero, no se preocupe.', 'Tranquilo, aquí espero.', 'Sin prisa, aquí estoy.']

// entrance: the door tile. say(man, text, seconds). onArrive(man): at the glass cases. onGone(): out the door.
// placed: already at his spot (a loaded save).
export function createMailman({ world, entrance, say, onArrive, onGone, placed = false }) {
  const man = createCharacter({ look: mailmanLook(), ...(placed ? MAIL_SPOT : entrance), facing: 'up', world })
  man.canUseDoor = true
  man.mail = true
  man.state = 'entering'
  let nagIn = 30
  let retry = 0
  const characterUpdate = man.update

  const atCounter = () => man.tile.y === MAIL_SPOT.y
  function arrive() {
    man.face('up')
    man.state = 'waiting'
    man.waiting = true
    onArrive?.(man)
  }

  man.update = (dt) => {
    if (man.state === 'gone') return
    characterUpdate(dt)
    if (man.state === 'entering' && !man.busy) {
      // At the glass cases (his spot, or beside it if a customer has it): he waits there.
      // Not there yet (stuck behind someone): as close as he can, and try again.
      if (atCounter()) arrive()
      else if ((retry -= dt) <= 0) {
        retry = 1
        man.goTo([MAIL_SPOT])
      }
    } else if (man.state === 'waiting' && (nagIn -= dt) <= 0) {
      nagIn = 35 + Math.random() * 25
      say(man, WAIT_LINES[Math.floor(Math.random() * WAIT_LINES.length)], 2.5)
    } else if (man.state === 'leaving' && !man.busy) {
      if (man.tile.x === entrance.x && man.tile.y === entrance.y) {
        man.state = 'gone'
        onGone?.(man)
      } else man.goTo([entrance])
    }
  }

  // Attended: off he goes.
  man.leave = () => {
    man.waiting = false
    man.state = 'leaving'
    man.goTo([entrance])
  }

  // The shoulder bag: a strap across the chest and the bag at the hip.
  const draw = man.draw
  man.draw = (ctx, cam) => {
    draw(ctx, cam)
    if (man.facing === 'up') return // behind him
    const { px, py } = man.pixel()
    const x = Math.round(cam.x + px + man.shiftX), y = Math.round(cam.y + py) + TILE - FEET_Y - Math.round(man.lift) // the frame's top
    for (let i = 0; i < 6; i++) fill(ctx, x + 5 + i, y + 12 + i, 1, 1, 'O')
    fill(ctx, x + 10, y + 19, 5, 4, 'O')
    fill(ctx, x + 10, y + 19, 5, 1, 'o')
    if (man.state === 'entering' || man.state === 'waiting') fill(ctx, x + 11, y + 20, 3, 1, 'w') // the letter, until he hands it over
  }

  if (placed) arrive()
  return man
}
