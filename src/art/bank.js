// Banco Atlas (a parody of Banco Atlántida): its own original logo, a red square with an "A" made
// of white and blue stripes; and a tiny bank front for the top bar while a loan is owed.
import { paint } from '../engine/sprite.js'

const LETTER_A = [
  '.....XX.....',
  '....XXXX....',
  '....XXXX....',
  '...XXXXXX...',
  '...XX..XX...',
  '..XX....XX..',
  '..XXXXXXXX..',
  '.XXXXXXXXXX.',
  '.XX......XX.',
  'XX........XX',
  'XX........XX',
]
export const BANK_LOGO = paint(16, 16, (g) => {
  g.box(0, 0, 16, 16, 'r', 'k')
  // The stripes: white and blue, a row each.
  LETTER_A.forEach((row, y) => [...row].forEach((c, x) => c === 'X' && g.px(x + 2, y + 3, y % 2 ? 'b' : 'w')))
})

// A bank front: a roof, three columns, a step. color: 'w' (owing) or 'r' (behind on the payments).
const front = (color) =>
  paint(9, 8, (g) => {
    g.hline(4, 0, 1, color)
    g.hline(2, 1, 5, color)
    g.hline(0, 2, 9, color)
    for (const x of [1, 4, 7]) g.vline(x, 3, 3, color)
    g.hline(0, 6, 9, color)
    g.hline(0, 7, 9, color)
  })
export const BANK_ICON = front('w')
export const BANK_ICON_LATE = front('r')
