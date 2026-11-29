import { paint } from '../engine/sprite.js'

// Corner brackets around a tile; `inset` pulls them inward for the pulse.
const brackets = (inset) =>
  paint(16, 16, (g) => {
    const a = inset, b = 15 - inset, len = 4
    for (const [x, y, sx, sy] of [[a, a, 1, 1], [b, a, -1, 1], [a, b, 1, -1], [b, b, -1, -1]]) {
      for (let i = 0; i < len; i++) {
        g.px(x + sx * i, y, 'w')
        g.px(x, y + sy * i, 'w')
      }
    }
  })

export const MARKER = [brackets(0), brackets(1), brackets(2), brackets(1)]
