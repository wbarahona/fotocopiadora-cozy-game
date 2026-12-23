// Machine art: copier models (16×24, on the floor), PC and printer (16×16, on the back counter).
import { paint } from '../engine/sprite.js'
import { COPIER } from './props.js'
import { COMPU } from './ciber.js'
import { compuFacing } from '../data/ciber.js'
import { decorSprite } from './decor.js'
import { STATIONS } from './consolas.js'
import { isDecor } from '../data/machines.js'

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

// The printer with a "sistema continuo": narrower, with its ink tanks (black, cyan, magenta,
// yellow) on the right side and the tubes going in over its top.
const printerTank = (state) =>
  paint(16, 16, (g) => {
    if (state !== 'idle') {
      const top = state === 'ready' ? 0 : 3
      g.box(2, top, 8, 7 - top, 'w') // sheets
      g.hline(3, top + 2, 6, 'G')
    }
    g.box(0, 5, 12, 9, 'G')
    g.hline(1, 6, 10, 'w')
    g.rect(2, 8, 8, 2, 'K') // paper slot
    g.px(10, 11, state === 'printing' ? 'v' : 'g')
    g.box(1, 13, 10, 3, 'g') // tray
    g.box(11, 6, 5, 9, 'c') // the tanks' clear box
    g.vline(12, 9, 5, 'k') // the inks, behind the clear front
    g.vline(13, 9, 5, '1')
    g.vline(14, 9, 3, 'I')
    g.vline(14, 12, 2, 'y')
    g.hline(9, 5, 4, 'K') // tubes into the printer
  })
const PRINTER_TANK = { idle: printerTank('idle'), printing: printerTank('printing'), ready: printerTank('ready') }

// Flatbed scanner on the counter.
export const SCANNER = paint(16, 16, (g) => {
  g.box(0, 6, 16, 9, 'G')
  g.box(1, 4, 14, 4, 'g') // lid
  g.hline(2, 5, 12, 'G')
  g.rect(2, 9, 12, 3, 'c') // glass edge
  g.px(13, 13, 'v')
})

// The Chinese line: yellowed plastic, patched up, a red sticker on everything.
const COMPU_CHINA = paint(16, 16, (g) => {
  g.box(1, 0, 13, 11, 'f') // a fat old tube monitor
  g.rect(3, 2, 8, 6, 'N')
  g.hline(4, 3, 3, 'V')
  g.hline(4, 5, 5, 'V')
  g.rect(12, 2, 1, 2, 'r')
  g.rect(12, 6, 1, 3, 'F')
  g.hline(2, 9, 11, 'e')
  g.box(0, 12, 15, 4, 'e')
  for (let x = 2; x < 13; x += 2) g.px(x, 13, 'F')
})
const printerChina = (state) =>
  paint(16, 16, (g) => {
    if (state !== 'idle') {
      const top = state === 'ready' ? 0 : 3
      g.box(4, top, 8, 7 - top, 'w')
      g.hline(5, top + 2, 6, 'G')
    }
    g.box(0, 5, 16, 9, 'f')
    g.hline(1, 6, 14, 'e')
    g.rect(3, 8, 10, 2, 'K')
    g.rect(1, 11, 3, 2, 'r') // sticker
    g.rect(10, 5, 4, 2, 'G') // a piece of tape holding it together
    g.px(13, 11, state === 'printing' ? 'v' : 'F')
    g.box(2, 13, 12, 3, 'F')
  })
const PRINTER_CHINA = { idle: printerChina('idle'), printing: printerChina('printing'), ready: printerChina('ready') }
const SCANNER_CHINA = paint(16, 16, (g) => {
  g.box(0, 6, 16, 9, 'f')
  g.box(0, 3, 15, 5, 'e') // a lid that doesn't quite close
  g.hline(1, 4, 12, 'w')
  g.rect(2, 9, 11, 2, 'C')
  g.rect(12, 12, 3, 2, 'r')
  g.hline(1, 13, 8, 'F')
})
const BINDER_CHINA = paint(16, 24, (g) => {
  g.box(0, 9, 16, 7, 'd') // a crooked little table
  g.hline(1, 10, 14, 'l')
  g.rect(1, 16, 2, 8, 'D')
  g.rect(13, 16, 2, 7, 'D')
  g.box(2, 3, 12, 8, 'f')
  g.hline(3, 4, 10, 'e')
  g.rect(4, 7, 8, 2, 'k')
  g.rect(3, 5, 2, 1, 'd') // rust
  g.rect(10, 4, 3, 2, 'r')
  g.line(13, 4, 15, 0, 'D')
  g.px(15, 0, 'b')
})

// All-in-one machines (heavy duty, on the floor like office copiers): scanner lid on top, a
// little control screen, the output tray on the side and paper drawers below.
// Epzon (carta): light grey, two drawers. Kanon Pro (oficio): dark, taller, with a document
// feeder on top and three drawers.
export const MULTI_EPZON = paint(16, 26, (g) => {
  g.box(1, 4, 14, 4, 'g') // scanner lid
  g.hline(2, 5, 12, 'G')
  g.box(0, 7, 16, 19, 'G') // body
  g.rect(2, 9, 4, 2, 'C') // control screen
  g.px(8, 10, 'v')
  g.px(10, 10, 'r')
  g.rect(13, 12, 3, 2, 'w') // output tray with a sheet
  for (const y of [15, 20]) {
    g.box(1, y, 14, 5, 'G') // paper drawers
    g.hline(5, y + 2, 6, 'g')
  }
  g.hline(1, 25, 14, 'k')
})
export const MULTI_KANON = paint(16, 30, (g) => {
  g.box(3, 0, 10, 4, 'K') // document feeder
  g.hline(4, 1, 8, 'w')
  g.box(1, 3, 14, 5, 'N') // scanner lid
  g.hline(2, 4, 12, 'K')
  g.box(0, 7, 16, 23, 'K') // body
  g.hline(1, 8, 14, 'g')
  g.rect(2, 9, 5, 3, 'c') // control screen
  g.px(9, 10, 'v')
  g.rect(13, 12, 3, 2, 'w') // output tray
  for (const y of [15, 19, 23]) {
    g.box(1, y, 14, 4, 'K') // paper drawers
    g.hline(5, y + 1, 6, 'g')
  }
  g.hline(1, 29, 14, 'k')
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

// The automatic binder (Felos): a bigger body on the work table, its slot, and two levers on
// the right: red to punch, blue to set the spiral.
export const BINDER_AUTO = paint(16, 24, (g) => {
  g.box(0, 10, 16, 6, 'l') // table top
  g.hline(1, 11, 14, 'u')
  g.rect(1, 16, 2, 8, 'O') // legs
  g.rect(13, 16, 2, 8, 'O')
  g.box(1, 2, 12, 10, 'G') // binder
  g.hline(2, 3, 10, 'w')
  g.rect(3, 5, 8, 2, 'k') // slot
  g.hline(3, 9, 8, 'b') // a blue stripe
  g.line(12, 5, 14, 1, 'g') // red lever
  g.px(14, 1, 'r')
  g.px(15, 0, 'r')
  g.line(12, 8, 15, 5, 'g') // blue lever
  g.px(15, 5, 'b')
  g.px(15, 4, 'b')
})

// Counter section (mueble): holds one table machine.
export const MUEBLE = paint(16, 20, (g) => {
  g.rect(0, 0, 16, 20, 'k')
  g.rect(1, 1, 14, 9, 'l')
  g.hline(1, 1, 14, 'u')
  g.rect(1, 11, 14, 8, 'o')
  g.hline(1, 17, 14, 'O')
})

const MACHINES_DECOR = { has: (type) => isDecor(type) } // every decoration (kind 'deco' in data/machines.js)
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

// Where each copier's light shows while it copies: the seam under its lid (sprite row), and
// where finished pages come out of the ones that print (side: to the right, otherwise down).
export const SCAN_SEAM = { 'copiadora-basica': 6, 'copiadora-kanon': 6, 'copiadora-rikoh': 6, 'multi-epzon': 7, 'multi-kanon': 7 }
export const PAGE_OUT = { 'impresora-china': { x: 4, y: 9 }, impresora: { x: 4, y: 9 }, 'impresora-tanque': { x: 2, y: 9 }, 'multi-epzon': { x: 13, y: 11, side: true }, 'multi-kanon': { x: 13, y: 11, side: true } }

const BY_TYPE = { 'compu-china': COMPU_CHINA, 'escaner-chino': SCANNER_CHINA, 'encuadernadora-china': BINDER_CHINA, computadora: PC, escaner: SCANNER, encuadernadora: BINDER, 'encuadernadora-auto': BINDER_AUTO, mueble: MUEBLE, empastadora: EMPASTADORA, 'multi-epzon': MULTI_EPZON, 'multi-kanon': MULTI_KANON }
// entry: optional, for decorations that change (plant days, mop held, the fan spinning).
export const machineSprite = (type, status = 'idle', entry) => {
  if (MACHINES_DECOR.has(type)) return decorSprite(type, entry)
  if (type === 'ciber') return COMPU[entry?.x ? compuFacing(entry) : 'up']
  if (STATIONS[type]) return STATIONS[type][entry?.x ? compuFacing(entry) : 'up'] // console stations
  if (type === 'impresora') return PRINTER[status] ?? PRINTER.idle
  if (type === 'impresora-tanque') return PRINTER_TANK[status] ?? PRINTER_TANK.idle
  if (type === 'impresora-china') return PRINTER_CHINA[status] ?? PRINTER_CHINA.idle
  if (type === 'plotter') return PLOTTER[status] ?? PLOTTER.idle
  return BY_TYPE[type] ?? MACHINE_SPRITES[type]
}
