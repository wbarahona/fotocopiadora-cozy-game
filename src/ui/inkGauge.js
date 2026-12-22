// How much ink a machine has, per gauge (data/ink.js): like the paper gauge (dark track, green,
// red when low) with a 5×5 swatch in front saying which ink: a black square for Negro, cyan,
// magenta and yellow stripes for Color. Shown inside the minigames (copier, the PC's print
// dialog, plotter, refilling) and in Inventario → Equipo.
import { fill, drawText, textWidth } from './draw.js'
import { LOW_INK } from '../data/ink.js'

const CMY = ['1', 'I', 'y']

export function drawInkSwatch(ctx, x, y, c) {
  fill(ctx, x, y, 5, 5, 'G')
  if (c === 'negro') fill(ctx, x + 1, y + 1, 3, 3, 'k')
  else CMY.forEach((p, i) => fill(ctx, x + 1 + i, y + 1, 1, 3, p))
}

// One ink's bar (level in %), w×h at x, y; upright fills from the bottom, the swatch on top.
export function drawInkBar(ctx, x, y, w, h, c, level, upright = false) {
  drawInkSwatch(ctx, x, y, c)
  const k = Math.max(0, Math.min(1, level / 100))
  const color = level <= LOW_INK ? 'r' : 'v'
  if (upright) {
    fill(ctx, x, y + 7, w, h - 7, 'k')
    const len = Math.round((h - 9) * k)
    if (len) fill(ctx, x + 1, y + h - 1 - len, w - 2, len, color)
  } else {
    fill(ctx, x + 7, y, w - 7, h, 'k')
    const len = Math.round((w - 9) * k)
    if (len) fill(ctx, x + 8, y + 1, len, h - 2, color)
  }
}

// A row like the paper gauge's (10 tall): the label, then a bar per gauge, side by side.
export function drawInkGauge(ctx, x, y, w, label, ink, colors, textColor = 'k') {
  drawText(ctx, label, x, y, textColor)
  const bx = x + textWidth(label) + 3
  const bw = Math.floor((x + w - bx - 3 * (colors.length - 1)) / colors.length)
  colors.forEach((c, i) => drawInkBar(ctx, bx + i * (bw + 3), y + 3, bw, 5, c, ink[c] ?? 0))
}

// Upright bars side by side (the copiers' panel): h tall, each 5 wide with a 4 px gap.
export function drawInkBars(ctx, x, y, h, ink, colors) {
  colors.forEach((c, i) => drawInkBar(ctx, x + i * 9, y, 5, h, c, ink[c] ?? 0, true))
}
