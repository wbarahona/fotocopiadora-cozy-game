// Console stations (original): a TV on a low wooden stand with the console on its shelf, by where
// whoever plays looks (like the ciber's compus): 'up' (middle of the floor), 'left' / 'right'
// (against that wall, seen from the side), 'down' (against the front wall: the TV's back).
// PleiSteicho: a black console with a blue light. Ecsbos: a white one with a green light.
import { paint, flipX } from '../engine/sprite.js'

const LOOKS = { pleisteicho: { body: 'k', light: 'b' }, ecsbos: { body: 'w', light: 'x' } }

function station(type, facing) {
  const { body, light } = LOOKS[type]
  return paint(16, 26, (g) => {
    if (facing === 'up') {
      g.box(0, 14, 16, 12, 'o') // the stand
      g.hline(1, 15, 14, 'l')
      g.rect(2, 18, 12, 6, 'O') // its open shelf
      g.box(4, 19, 8, 4, body) // the console
      g.px(10, 20, light)
      g.box(1, 1, 14, 12, 'K') // the TV, its screen toward us
      g.rect(2, 2, 12, 9, 'N')
      g.rect(6, 13, 4, 1, 'k')
      g.box(12, 16, 3, 2, 'g') // a controller on top
    } else if (facing === 'left') {
      g.box(0, 10, 16, 16, 'o')
      g.hline(1, 11, 14, 'l')
      g.rect(3, 16, 10, 8, 'O')
      g.box(5, 17, 7, 4, body)
      g.px(10, 18, light)
      g.box(1, 2, 5, 9, 'K') // the TV's back
      g.box(5, 0, 4, 12, 'K') // its frame
      g.rect(7, 1, 2, 10, 'N') // the screen, at an angle
      g.box(11, 12, 3, 2, 'g')
    } else {
      g.box(0, 12, 16, 14, 'o')
      g.hline(1, 13, 14, 'l')
      g.rect(2, 17, 12, 7, 'O')
      g.box(4, 18, 8, 4, body)
      g.px(10, 19, light)
      g.box(2, 2, 12, 10, 'K') // the TV from behind
      g.hline(4, 5, 8, 'g')
      g.hline(4, 8, 8, 'g')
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
  up: { x: 2, y: 2, w: 12, h: 9 },
  left: { x: 7, y: 1, w: 2, h: 10 },
  right: { x: 7, y: 1, w: 2, h: 10 },
  down: { x: 4, y: 1, w: 8, h: 1 },
}
