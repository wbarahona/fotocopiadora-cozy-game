import { paint, flipX } from '../engine/sprite.js'

const floor = (base) =>
  paint(16, 16, (g) => {
    g.rect(0, 0, 16, 16, base)
    g.hline(0, 15, 16, 'F')
    g.vline(15, 0, 16, 'F')
    g.hline(1, 1, 2, 'w')
    g.px(1, 2, 'w')
  })

export const FLOOR_A = floor('f')
export const FLOOR_B = floor('e')

// Back wall, upper row: wall thickness band + painted face.
export const WALL_TOP = paint(16, 16, (g) => {
  g.rect(0, 0, 16, 4, 'K')
  g.hline(0, 4, 16, 'k')
  g.rect(0, 5, 16, 11, 'm')
  g.hline(0, 5, 16, 'n')
  g.px(4, 10, 'M')
  g.px(11, 8, 'M')
})

// Back wall, lower row: painted face + wooden baseboard.
export const WALL_LOW = paint(16, 16, (g) => {
  g.rect(0, 0, 16, 16, 'm')
  g.px(7, 4, 'M')
  g.hline(0, 12, 16, 'M')
  g.hline(0, 13, 16, 'o')
  g.hline(0, 14, 16, 'O')
  g.hline(0, 15, 16, 'k')
})

export const WALL_SIDE_L = paint(16, 16, (g) => {
  g.rect(0, 0, 15, 16, 'K')
  g.vline(15, 0, 16, 'k')
})
export const WALL_SIDE_R = flipX(WALL_SIDE_L)

export const WALL_BOTTOM = paint(16, 16, (g) => {
  g.hline(0, 0, 16, 'k')
  g.rect(0, 1, 16, 15, 'K')
})

// Doorway with sunlight coming in.
export const DOOR_L = paint(16, 16, (g) => {
  g.rect(0, 0, 16, 16, 't')
  g.rect(0, 9, 16, 7, 'w')
  g.vline(0, 0, 16, 'k')
  g.rect(1, 0, 2, 16, 'O')
})
export const DOOR_R = flipX(DOOR_L)
