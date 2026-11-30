// Pixel UI drawing helpers (panels, buttons, text) on the game canvas.
import { PALETTE } from '../art/palette.js'
import { drawText, textWidth } from '../engine/text.js'

export function fill(ctx, x, y, w, h, color) {
  ctx.fillStyle = PALETTE[color] ?? color
  ctx.fillRect(Math.round(x), Math.round(y), w, h)
}

// Rounded panel with an outline.
export function panel(ctx, x, y, w, h, color = 'w', line = 'k') {
  fill(ctx, x + 1, y, w - 2, h, line)
  fill(ctx, x, y + 1, w, h - 2, line)
  fill(ctx, x + 1, y + 1, w - 2, h - 2, color)
}

export const contains = (r, px, py) => px >= r.x && py >= r.y && px < r.x + r.w && py < r.y + r.h

export const BUTTON_H = 14

// A button rect sized to its label (pad: space on each side; bold: label weight).
export function buttonRect(label, x, y, minW = 0, pad = 6, bold = true) {
  return { x, y, w: Math.max(minW, textWidth(label, { bold }) + pad * 2), h: BUTTON_H, label, bold }
}

// Same, but with its right edge at `right`.
export function buttonRectRight(label, right, y, minW = 0, pad = 6, bold = true) {
  const r = buttonRect(label, 0, y, minW, pad, bold)
  return { ...r, x: right - r.w }
}

// Buttons drawn in the last frame, so a tap on any of them can click (see buttonAt).
const drawn = []
export const clearButtons = () => (drawn.length = 0)
export const buttonAt = (px, py) => drawn.some((r) => contains(r, px, py))

export function button(ctx, r, color, { dx = 0, textColor = 'w' } = {}) {
  const x = r.x + dx
  drawn.push({ x, y: r.y, w: r.w, h: r.h })
  panel(ctx, x, r.y, r.w, r.h, color)
  fill(ctx, x + 1, r.y + r.h - 2, r.w - 2, 1, 'k') // bottom shade
  const bold = r.bold ?? true
  const tw = textWidth(r.label, { bold })
  drawText(ctx, r.label, x + Math.floor((r.w - tw) / 2), r.y + 1, textColor, { bold })
}

export { drawText, textWidth }
