// Goods inside the glass display cases and boxes on the back shelf, drawn from real stock.
// A case is seen in 3/4: through the glass top you see a back row of goods (their top and a
// bit of their front), through the front glass a front row (their front). Glass goes on top.
import { paint } from '../engine/sprite.js'

// Which case shows which goods (left to right).
export const CASE_GROUPS = [
  // Papel
  ['resma', 'resma-oficio', 'cartulina-roja', 'cartulina-azul', 'cartulina-amarilla', 'cartulina-verde', 'cartulina-blanca', 'papel-lustre', 'crepe', 'foami', 'folder', 'sobre', 'libro-naturales', 'libro-sociales', 'libro-espanol', 'sobre-blanco', 'folder-plastico'],
  // Para escribir
  ['pluma-azul', 'pluma-roja', 'pluma-negra', 'lapiz', 'marcador', 'fosforescente', 'corrector', 'borrador', 'sacapuntas', 'regla', 'pincel', 'temperas', 'geometrico', 'compas', 'estuche', 'marcador-pizarra', 'portaminas', 'minas', 'pluma-gel', 'lapices-color'],
  // Oficina y escuela
  ['cuaderno-espiral', 'cuaderno-cosido', 'tape', 'masking', 'clips', 'grapas', 'grapadora', 'pega', 'resistol', 'tijera', 'crayolas', 'calculadora', 'mochila', 'usb', 'cartucho-negro', 'cartucho-color', 'botella-negra', 'botella-color', 'perforadora', 'archivador', 'post-it', 'tape-ancho', 'pizarra', 'borrador-pizarra', 'agenda', 'plastilina', 'silicon-barra', 'pistola-silicon', 'calc-cientifica', 'cable-usb', 'cargador', 'audifonos', 'mouse'],
]

// How each item looks: [shape, main color, second color].
const LOOK = {
  resma: ['ream', 'r'],
  'resma-oficio': ['ream', 'b'],
  'cartulina-roja': ['sheets', 'r', 'R'],
  'cartulina-azul': ['sheets', 'b', 'B'],
  'cartulina-amarilla': ['sheets', 'y', 'Y'],
  'cartulina-verde': ['sheets', 'v', 'V'],
  'cartulina-blanca': ['sheets', 'w', 'G'],
  'papel-lustre': ['sheets', 'i', 'b'],
  crepe: ['sheets', 'P', 'i'],
  'libro-naturales': ['notebook', 'v', 'V'],
  'libro-sociales': ['notebook', 'o', 'O'],
  'libro-espanol': ['notebook', 'r', 'R'],
  pincel: ['pens', 'O'],
  temperas: ['box', 'w', 'crayons'],
  geometrico: ['long', 'c', 'C'],
  compas: ['long', 'g', 'K'],
  estuche: ['block', 'i', 'I'],
  mochila: ['box', 'b', 'B'],
  usb: ['block', 'b', 'G'],
  'cartucho-negro': ['box', 'K', 'k'],
  'cartucho-color': ['box', 'K', 'I'],
  'botella-negra': ['bottle', 'K', 'k'],
  'botella-color': ['bottle', 'w', '1'],
  foami: ['sheets', 'T', 'U'],
  folder: ['sheets', 'u', 'l'],
  sobre: ['sheets', 'l', 'o'],
  'pluma-azul': ['pens', 'b'],
  'pluma-roja': ['pens', 'r'],
  'pluma-negra': ['pens', 'k'],
  lapiz: ['pens', 'y'],
  marcador: ['pens', 'K'],
  fosforescente: ['pens', 'x'],
  corrector: ['bottle', 'w', 'b'],
  borrador: ['block', 'w', 'P'],
  sacapuntas: ['block', 'b', 'B'],
  regla: ['long', 'y', 'Y'],
  'cuaderno-espiral': ['notebook', 'b', 'G'],
  'cuaderno-cosido': ['notebook', 'r', 'R'],
  tape: ['roll', 'c', 'C'],
  masking: ['roll', 'u', 'l'],
  clips: ['block', 'v', 'V'],
  grapas: ['block', 'G', 'g'],
  grapadora: ['box', 'K', 'g'],
  pega: ['bottle', 'P', 'w'],
  resistol: ['bottle', 'w', 'y'],
  tijera: ['long', 'r', 'G'],
  crayolas: ['box', 'y', 'crayons'],
  calculadora: ['box', 'K', 'screen'],
  perforadora: ['box', 'K', 'g'],
  archivador: ['notebook', 'b', 'B'],
  'post-it': ['block', 'y', 'Y'],
  'tape-ancho': ['roll', 'o', 'O'],
  'sobre-blanco': ['sheets', 'w', 'G'],
  'folder-plastico': ['sheets', 'c', 'C'],
  pizarra: ['box', 'w', 'g'],
  'marcador-pizarra': ['pens', 'b'],
  'borrador-pizarra': ['block', 'K', 'w'],
  agenda: ['notebook', 'K', 'r'],
  portaminas: ['pens', 'C'],
  minas: ['block', 'c', 'k'],
  'pluma-gel': ['pens', 'i'],
  'lapices-color': ['box', 'v', 'crayons'],
  plastilina: ['block', 'r', 'v'],
  'silicon-barra': ['pens', 'G'],
  'pistola-silicon': ['box', 'y', 'K'],
  'calc-cientifica': ['box', 'B', 'screen'],
  'cable-usb': ['roll', 'K', 'G'],
  cargador: ['block', 'w', 'G'],
  audifonos: ['box', 'k', 'G'],
  mouse: ['block', 'K', 'G'],
}

// Stock → how much of it shows (1 to 3).
export const stockLevel = (n) => (n <= 2 ? 1 : n <= 5 ? 2 : 3)

const W = 5 // every mini is 5 px wide; drawn bottom-aligned in its slot
const BACK_H = 7
const FRONT_H = 5

// Back row (seen through the glass top, 3/4): top face, then a strip of the front face.
const BACK = {
  ream: (g, n, c) => {
    const top = 7 - (n + 3)
    g.rect(0, top, W, 2, 'w')
    for (let i = 0; i < n + 1; i++) g.hline(0, top + 2 + i, W, i === 1 ? c : 'G')
  },
  sheets: (g, n, c, d) => {
    const top = 7 - (n + 3)
    g.rect(0, top, W, 3, c)
    for (let i = 0; i < n; i++) g.hline(0, top + 3 + i, W, i % 2 ? c : d)
  },
  pens: (g, n, c) => {
    for (let i = 0; i < n + 1; i++) {
      const y = 6 - i * 2
      g.hline(0, y, 4, i % 2 ? 'G' : 'w')
      g.px(4, y, c)
    }
  },
  bottle: (g, n, c, d) => {
    for (let i = 0; i < n; i++) {
      const x = i * 2
      g.rect(x, 3, 2, 2, d)
      g.rect(x, 5, 2, 2, c)
    }
  },
  block: (g, n, c, d) => {
    for (let i = 0; i < n; i++) {
      const y = 6 - i * 2
      g.rect(0, y - 1, 4, 1, c)
      g.rect(0, y, 4, 1, d)
    }
  },
  long: (g, n, c, d) => {
    for (let i = 0; i < n; i++) {
      const y = 6 - i * 2
      g.hline(0, y, W, c)
      g.px(1, y, d)
      g.px(3, y, d)
    }
  },
  notebook: (g, n, c, d) => {
    const top = 7 - (n + 3)
    g.rect(0, top, W, 3, c)
    g.vline(0, top, 3, d) // spine or spiral
    for (let i = 0; i < n; i++) g.hline(0, top + 3 + i, W, i % 2 ? c : 'w')
  },
  roll: (g, n, c, d) => {
    for (let i = 0; i < n; i++) {
      const x = i % 2 ? 1 : 0
      const y = 6 - i * 2
      g.hline(x + 1, y - 2, 3, c)
      g.px(x, y - 1, c)
      g.px(x + 4, y - 1, c)
      g.px(x + 2, y - 1, 'G')
      g.hline(x + 1, y, 3, d)
    }
  },
  box: (g, n, c, d) => {
    const top = 7 - (n + 3)
    g.rect(0, top, W, 3, c)
    if (d === 'crayons') for (let x = 0; x < W; x++) g.px(x, top, ['r', 'b', 'v', 'y', 'P'][x])
    else if (d === 'screen') g.hline(1, top + 1, 3, 'G')
    else g.hline(0, top + 1, W, d)
    for (let i = 0; i < n; i++) g.hline(0, top + 3 + i, W, 'k')
  },
}

// Front row (seen through the front glass): just the front faces.
const FRONT = {
  ream: (g, n, c) => {
    const h = n + 2
    for (let i = 0; i < h; i++) g.hline(0, 5 - h + i, W, i === Math.floor(h / 2) ? c : i % 2 ? 'G' : 'w')
  },
  sheets: (g, n, c, d) => {
    for (let i = 0; i < n + 1; i++) g.hline(0, 4 - i, W, i % 2 ? d : c)
  },
  pens: (g, n, c) => {
    // A cup of pens: tips sticking out.
    g.rect(0, 3, W, 2, 'K')
    for (let i = 0; i < n + 1; i++) {
      const x = [1, 3, 2][i]
      g.vline(x, 1 + (i % 2), 2 - (i % 2), 'w')
      g.px(x, i % 2, c)
    }
  },
  bottle: (g, n, c, d) => {
    for (let i = 0; i < n; i++) {
      const x = i * 2
      g.px(x, 1, d)
      g.rect(x, 2, 2, 3, c)
    }
  },
  block: (g, n, c, d) => {
    for (let i = 0; i < n; i++) {
      g.rect(i % 2, 4 - i, 4, 1, i % 2 ? d : c)
    }
    g.hline(0, 4, 4, c)
  },
  long: (g, n, c, d) => {
    for (let i = 0; i < n; i++) {
      g.hline(0, 4 - i, W, c)
      g.px(2, 4 - i, d)
    }
  },
  notebook: (g, n, c) => {
    for (let i = 0; i < n + 1; i++) g.hline(0, 4 - i, W, i % 2 ? 'w' : c)
  },
  roll: (g, n, c, d) => {
    for (let i = 0; i < n; i++) {
      const x = i % 2 ? 1 : 0
      g.rect(x, 4 - i * 2 - 1, 4, 2, c)
      g.px(x + 1, 4 - i * 2 - 1, d)
    }
  },
  box: (g, n, c, d) => {
    const h = n + 2
    g.rect(0, 5 - h, W, h, c)
    if (d === 'crayons') for (let x = 0; x < W; x++) g.px(x, 5 - h, ['r', 'b', 'v', 'y', 'P'][x])
    else if (d === 'screen') g.hline(1, 5 - h + 1, 3, 'G')
    else g.hline(0, 5 - h + 1, W, d)
  },
}

const cache = new Map()
function mini(view, id, level) {
  const key = `${view}:${id}:${level}`
  let sprite = cache.get(key)
  if (!sprite) {
    const [shape, c, d] = LOOK[id]
    const draw = view === 'back' ? BACK[shape] : FRONT[shape]
    sprite = paint(W, view === 'back' ? BACK_H : FRONT_H, (g) => draw(g, level, c, d))
    cache.set(key, sprite)
  }
  return sprite
}

// Slots inside the case sprite (pixels): five across, back row through the glass top
// (bottom at row 9) and front row through the front glass (bottom at row 16).
const SLOT_X = [3, 8, 13, 18, 23]
const BACK_BOTTOM = 9
const FRONT_BOTTOM = 16

// What one case shows: [sprite, dx, dy], back row first. Items in stock go by how many
// there are (most first), alternating back and front rows; sold out ones don't show.
export function caseGoods(caseIndex, inventory) {
  const stock = (id) => inventory.find((i) => i.id === id)?.stock ?? 0
  const shown = CASE_GROUPS[caseIndex]
    .filter((id) => stock(id) > 0)
    .sort((a, b) => stock(b) - stock(a))
    .slice(0, SLOT_X.length * 2)
  const back = shown.filter((_, i) => i % 2 === 0)
  const front = shown.filter((_, i) => i % 2 === 1)
  return [
    ...back.map((id, i) => [mini('back', id, stockLevel(stock(id))), SLOT_X[i], BACK_BOTTOM - BACK_H]),
    ...front.map((id, i) => [mini('front', id, stockLevel(stock(id))), SLOT_X[i], FRONT_BOTTOM - FRONT_H]),
  ]
}

// Glass panes, drawn see-through over the goods: tint plus a few shine streaks.
export const GLASS_TOP = paint(28, 8, (g) => g.rect(0, 0, 28, 8, 'c'))
export const GLASS_TOP_SHINE = paint(28, 8, (g) => {
  g.line(3, 7, 8, 2, 'w')
  g.line(6, 7, 11, 2, 'w')
  g.line(19, 7, 22, 4, 'w')
})
export const GLASS_FRONT = paint(28, 6, (g) => g.rect(0, 0, 28, 6, 'c'))
export const GLASS_FRONT_SHINE = paint(28, 6, (g) => {
  g.line(2, 5, 5, 0, 'w')
  g.line(20, 5, 23, 0, 'w')
})

// ---- Back shelf: cardboard boxes, as many as the total stock -------------------------

// Spots for boxes on the shelf's three levels (shelf sprite pixels), in filling order.
const SHELF_SPOTS = [
  [4, 24], [10, 24], [16, 24], [22, 24],
  [4, 15], [10, 15], [16, 15], [22, 15],
  [4, 6], [10, 6], [16, 6], [22, 6],
]
export const SHELF_BOXES = SHELF_SPOTS.length

// A cardboard box (with a colored label so they don't all look the same).
const BOX_LABELS = ['w', 'r', 'b', 'y', 'v', 'P']
const shelfBox = BOX_LABELS.map((label) =>
  paint(5, 6, (g) => {
    g.rect(0, 0, 5, 6, 'o')
    g.hline(0, 0, 5, 'l') // lid
    g.vline(2, 0, 2, 'O') // tape
    g.rect(1, 3, 3, 2, label)
  }),
)

// [sprite, dx, dy] for `count` boxes, bottom level first.
export function shelfBoxes(count) {
  return SHELF_SPOTS.slice(0, count).map(([dx, dy], i) => [shelfBox[(i * 5) % shelfBox.length], dx, dy + 1])
}
