// Console stations (original): a TV on a low wooden stand with the console on its shelf, by where
// whoever plays looks (like the ciber's compus): 'up' (middle of the floor), 'left' / 'right'
// (against that wall, seen from the side), 'down' (against the front wall: the TV's back).
// PleiSteicho: a black console with a blue light. Ecsbos: a white one with a green light.
import { paint, flipX } from '../engine/sprite.js'

const LOOKS = { pleisteicho: { body: 'k', light: 'b' }, ecsbos: { body: 'w', light: 'x' } }

// Drawn in the ciber compu's 3/4 (art/ciber.js): the stand's top, deeper from the side, over its
// front face. The console only shows on the open shelf from the front ('up'); from the side we
// see the stand's side panel and from 'down' its back panel, with the console's light through
// the cable hole. The controller on top is in the console's color, to tell them apart.
function station(type, facing) {
  const { body, light } = LOOKS[type]
  return paint(16, 26, (g) => {
    if (facing === 'up') {
      g.box(0, 13, 16, 5, 'l') // the stand's top
      g.hline(1, 14, 14, 'u')
      g.box(0, 17, 16, 9, 'o') // its front, with the open shelf
      g.rect(2, 19, 12, 5, 'O')
      g.box(4, 20, 8, 3, body) // the console
      g.px(10, 21, light)
      g.hline(1, 24, 14, 'O')
      g.box(1, 0, 14, 11, 'K') // the TV, its screen toward us
      g.rect(2, 1, 12, 8, 'N')
      g.box(5, 11, 6, 2, 'K') // its foot
      g.box(12, 14, 3, 2, body) // the controller
    } else if (facing === 'left') {
      g.box(0, 8, 16, 11, 'l') // the top, deeper from the side
      g.hline(1, 9, 14, 'u')
      g.box(0, 18, 16, 8, 'o') // the side panel (the shelf opens toward the room)
      g.hline(1, 24, 14, 'O')
      g.box(1, 2, 5, 9, 'K') // the TV's back
      g.box(5, 0, 4, 13, 'K') // its frame
      g.rect(7, 1, 2, 11, 'N') // the screen, at an angle
      g.box(4, 12, 4, 2, 'K') // its foot
      g.box(10, 11, 4, 3, body) // the controller
    } else {
      g.box(0, 10, 16, 6, 'l') // the top
      g.hline(1, 11, 14, 'u')
      g.box(0, 15, 16, 11, 'o') // the back panel
      g.hline(1, 24, 14, 'O')
      g.rect(6, 18, 4, 3, 'N') // the cable hole, the console's light glowing through
      g.px(8, 19, light)
      g.line(5, 12, 6, 18, 'k') // cables from the TV into the hole
      g.line(10, 12, 9, 18, 'k')
      g.box(2, 2, 12, 10, 'K') // the TV from behind
      g.hline(4, 5, 8, 'g')
      g.hline(4, 8, 8, 'g')
      g.box(12, 11, 3, 3, body) // the controller
    }
  })
}

export const STATIONS = Object.fromEntries(
  Object.keys(LOOKS).map((type) => {
    const left = station(type, 'left')
    return [type, { up: station(type, 'up'), left, right: flipX(left), down: station(type, 'down') }]
  }),
)
// The TV's screen in each sprite (the game shows there; from behind, a strip of light on top).
export const TV_GLASS = {
  up: { x: 2, y: 1, w: 12, h: 8 },
  left: { x: 7, y: 1, w: 2, h: 11 },
  right: { x: 7, y: 1, w: 2, h: 11 },
  down: { x: 4, y: 1, w: 8, h: 1 },
}
