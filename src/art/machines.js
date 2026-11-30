// Machine art: copier models (16×24, on the floor), PC and printer (16×16, on the back counter).
import { paint } from '../engine/sprite.js'
import { COPIER } from './props.js'
import { decorSprite } from './decor.js'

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

// Flatbed scanner on the counter.
export const SCANNER = paint(16, 16, (g) => {
  g.box(0, 6, 16, 9, 'G')
  g.box(1, 4, 14, 4, 'g') // lid
  g.hline(2, 5, 12, 'G')
  g.rect(2, 9, 12, 3, 'c') // glass edge
  g.px(13, 13, 'v')
})

// Plotter: wide, on legs, with a roll. queued: a job is waiting (light on).
const plotter = (queued) =>
  paint(32, 24, (g) => {
    g.box(0, 3, 32, 9, 'K')
    g.hline(1, 4, 30, 'g')
    g.rect(3, 6, 26, 2, 'k') // paper slot
    g.box(2, 11, 28, 4, 'G') // roll holder
    g.disc(16, 13, 1, 'w')
    g.rect(3, 15, 2, 9, 'k') // legs
    g.rect(27, 15, 2, 9, 'k')
    g.hline(3, 22, 26, 'k')
    g.rect(25, 0, 5, 4, 'g') // panel
    g.px(27, 1, queued ? 'y' : 'g')
  })
export const PLOTTER = { idle: plotter(false), queued: plotter(true) }

// Spiral binder on a little work table.
export const BINDER = paint(16, 24, (g) => {
  g.box(0, 9, 16, 7, 'l') // table top
  g.hline(1, 10, 14, 'u')
  g.rect(1, 16, 2, 8, 'O') // legs
  g.rect(13, 16, 2, 8, 'O')
  g.box(2, 3, 12, 8, 'K') // binder
  g.hline(3, 4, 10, 'g')
  g.rect(4, 7, 8, 2, 'k') // slot
  g.line(13, 4, 15, 0, 'g') // lever
  g.px(15, 0, 'r')
})

// Counter section (mueble): holds one table machine.
export const MUEBLE = paint(16, 20, (g) => {
  g.rect(0, 0, 16, 20, 'k')
  g.rect(1, 1, 14, 9, 'l')
  g.hline(1, 1, 14, 'u')
  g.rect(1, 11, 14, 8, 'o')
  g.hline(1, 17, 14, 'O')
})

const MACHINES_DECOR = new Set(['planta', 'garrafon', 'trapeador', 'banca', 'ventilador', 'basurero', 'palmera', 'revistero'])
// Hard cover press (empastadora): a cabinet with a press plate, its screw wheel on top and a
// little pot of hot glue on the side.
export const EMPASTADORA = paint(16, 26, (g) => {
  g.box(1, 13, 14, 13, 'K') // cabinet
  g.hline(2, 14, 12, 'g')
  g.rect(3, 18, 10, 5, 'N')
  g.hline(3, 18, 10, 'k')
  g.box(2, 9, 12, 5, 'G') // press plate
  g.hline(3, 10, 10, 'w')
  g.vline(7, 3, 6, 'K') // screw
  g.vline(8, 3, 6, 'g')
  g.box(3, 1, 10, 3, 'r') // wheel
  g.hline(4, 2, 8, 'R')
  g.box(11, 15, 4, 4, 'O') // glue pot
  g.hline(12, 15, 2, 'u')
})

const BY_TYPE = { computadora: PC, escaner: SCANNER, encuadernadora: BINDER, mueble: MUEBLE, empastadora: EMPASTADORA }
// entry: optional, for decorations that change (plant days, mop held, the fan spinning).
export const machineSprite = (type, status = 'idle', entry) => {
  if (MACHINES_DECOR.has(type)) return decorSprite(type, entry)
  if (type === 'impresora') return PRINTER[status] ?? PRINTER.idle
  if (type === 'plotter') return PLOTTER[status] ?? PLOTTER.idle
  return BY_TYPE[type] ?? MACHINE_SPRITES[type]
}
