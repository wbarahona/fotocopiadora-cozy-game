// Machine art: copier models (16×24, on the floor), PC and printer (16×16, on the back counter).
import { paint } from '../engine/sprite.js'
import { COPIER } from './props.js'

// Copiers: body color, panel color, accent.
const copier = (body, shade, panel, accent) =>
  paint(16, 24, (g) => {
    g.box(1, 1, 14, 6, body) // lid
    g.rect(3, 3, 10, 2, 'w') // paper on top
    g.box(1, 6, 14, 4, panel) // control panel
    g.rect(3, 7, 4, 2, 'c') // touch screen
    g.px(10, 8, 'v')
    g.px(12, 8, accent)
    g.box(1, 9, 14, 14, body) // drawers
    for (const y of [13, 17]) g.hline(2, y, 12, shade)
    for (const y of [11, 15, 19]) g.rect(6, y, 4, 1, 'k')
    g.hline(2, 21, 12, accent) // brand stripe
    g.rect(2, 23, 2, 1, 'K')
    g.rect(12, 23, 2, 1, 'K')
  })

export const MACHINE_SPRITES = {
  'copiadora-basica': COPIER,
  'copiadora-kanon': copier('w', 'G', 'G', 'r'),
  'copiadora-rikoh': copier('K', 'k', 'g', 'b'),
}

// PC on the counter: monitor and keyboard.
export const PC = paint(16, 16, (g) => {
  g.box(2, 0, 12, 10, 'K')
  g.rect(3, 1, 10, 8, 'C')
  g.hline(4, 2, 5, 'c')
  g.rect(7, 10, 2, 2, 'K')
  g.box(1, 12, 14, 4, 'G')
  for (let x = 3; x < 13; x += 2) g.px(x, 13, 'g')
})

// Printer: idle, printing (paper half out), ready (sheets in the tray).
const printer = (state) =>
  paint(16, 16, (g) => {
    if (state !== 'idle') {
      const top = state === 'ready' ? 0 : 3
      g.box(4, top, 8, 7 - top, 'w') // sheets
      g.hline(5, top + 2, 6, 'G')
    }
    g.box(0, 5, 16, 9, 'G')
    g.hline(1, 6, 14, 'w')
    g.rect(3, 8, 10, 2, 'K') // paper slot
    g.px(13, 11, state === 'printing' ? 'v' : 'g')
    g.box(2, 13, 12, 3, 'g') // tray
  })
export const PRINTER = { idle: printer('idle'), printing: printer('printing'), ready: printer('ready') }

export const machineSprite = (type, status = 'idle') => (type === 'impresora' ? PRINTER[status] : type === 'computadora' ? PC : MACHINE_SPRITES[type])
