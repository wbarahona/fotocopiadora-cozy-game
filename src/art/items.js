// Item art: 8×8 icons for lists, and small "minis" drawn inside the display cases.
import { paint } from '../engine/sprite.js'

const INK = { azul: 'b', roja: 'r', negra: 'k', amarilla: 'y' }

const ream = paint(8, 8, (g) => {
  g.box(0, 2, 8, 6, 'w')
  g.hline(1, 2, 6, 'G')
  g.rect(1, 4, 6, 2, 'r')
})
const sheet = (c) =>
  paint(8, 8, (g) => {
    g.box(0, 1, 8, 7, c)
    g.line(2, 2, 5, 2, 'w')
  })
const pen = (c) =>
  paint(8, 8, (g) => {
    g.line(1, 6, 5, 2, 'G')
    g.line(2, 6, 6, 2, 'w')
    g.line(1, 7, 2, 6, 'k')
    g.rect(5, 0, 2, 3, c)
    g.px(7, 1, c)
  })

export const ICONS = {
  resma: ream,
  'cartulina-roja': sheet('r'),
  'cartulina-azul': sheet('b'),
  'cartulina-amarilla': sheet('y'),
  'pluma-azul': pen(INK.azul),
  'pluma-roja': pen(INK.roja),
  'pluma-negra': pen(INK.negra),
}

// Minis: how one unit looks lying inside a display case (seen through the glass).
const miniReam = paint(8, 4, (g) => {
  g.box(0, 0, 8, 4, 'w')
  g.hline(1, 2, 6, 'r')
})
const miniSheet = (c) =>
  paint(8, 3, (g) => {
    g.rect(0, 0, 8, 3, c)
    g.hline(1, 0, 6, 'w')
  })
const miniPen = (c) =>
  paint(8, 2, (g) => {
    g.hline(0, 0, 6, 'w')
    g.hline(0, 1, 6, 'G')
    g.rect(6, 0, 2, 2, c)
  })

export const MINIS = {
  resma: miniReam,
  'cartulina-roja': miniSheet('r'),
  'cartulina-azul': miniSheet('b'),
  'cartulina-amarilla': miniSheet('y'),
  'pluma-azul': miniPen(INK.azul),
  'pluma-roja': miniPen(INK.roja),
  'pluma-negra': miniPen(INK.negra),
}

// Angry mark shown over impatient customers.
export const ANGRY_MARK = paint(7, 7, (g) => {
  for (const [x, y] of [[1, 0], [0, 1], [5, 0], [6, 1], [0, 5], [1, 6], [6, 5], [5, 6]]) g.px(x, y, 'r')
  g.rect(2, 1, 1, 2, 'r')
  g.rect(1, 2, 2, 1, 'r')
  g.rect(4, 1, 1, 2, 'r')
  g.rect(4, 2, 2, 1, 'r')
  g.rect(2, 4, 1, 2, 'r')
  g.rect(1, 4, 2, 1, 'r')
  g.rect(4, 4, 1, 2, 'r')
  g.rect(4, 4, 2, 1, 'r')
})
