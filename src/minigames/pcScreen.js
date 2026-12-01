// The shop PC's desktop bits, shared by the minigames that show its monitor: a classic blue
// taskbar (green Inicio button with a little sheet, the open window, the game's time) and
// windows with a title bar. Original art.
import { fill, panel, drawText, textWidth } from '../ui/draw.js'

export const TASKBAR_H = 13

export function drawTaskbar(ctx, monitor, { window = null, time = '' }) {
  const y = monitor.y + monitor.h - TASKBAR_H
  const right = monitor.x + monitor.w
  fill(ctx, monitor.x, y, monitor.w, TASKBAR_H, 'b')
  fill(ctx, monitor.x, y, monitor.w, 1, 'C') // shine along the top
  fill(ctx, monitor.x, y + TASKBAR_H - 1, monitor.w, 1, 'B')
  // Inicio: green, rounded on its right end.
  const sw = textWidth('Inicio', { bold: true }) + 18
  fill(ctx, monitor.x, y, sw - 1, TASKBAR_H, 'V')
  fill(ctx, monitor.x + sw - 1, y + 1, 1, TASKBAR_H - 2, 'V')
  fill(ctx, monitor.x, y + 1, sw - 3, TASKBAR_H - 4, 'v')
  fill(ctx, monitor.x + 1, y + 1, sw - 5, 1, 'x')
  fill(ctx, monitor.x + 3, y + 3, 6, 7, 'w')
  fill(ctx, monitor.x + 4, y + 5, 4, 1, 'b')
  fill(ctx, monitor.x + 4, y + 7, 4, 1, 'r')
  drawText(ctx, 'Inicio', monitor.x + 12, y + 1, 'w', { bold: true })
  // Tray with the time.
  const tw = textWidth(time) + 8
  fill(ctx, right - tw, y, tw, TASKBAR_H, 'C')
  fill(ctx, right - tw, y, 1, TASKBAR_H, 'B')
  drawText(ctx, time, right - tw + 4, y + 1, 'k')
  if (!window) return
  const ww = textWidth(window) + 8
  fill(ctx, monitor.x + sw + 4, y + 2, ww, TASKBAR_H - 4, 'B')
  drawText(ctx, window, monitor.x + sw + 8, y + 1, 'w')
}

export function drawWindow(ctx, r, title) {
  panel(ctx, r.x, r.y, r.w, r.h, 'w', 'B')
  fill(ctx, r.x + 1, r.y + 1, r.w - 2, 11, 'b')
  fill(ctx, r.x + 1, r.y + 1, r.w - 2, 1, 'C')
  drawText(ctx, title, r.x + 4, r.y + 1, 'w', { bold: true })
  const c = { x: r.x + r.w - 11, y: r.y + 2 }
  fill(ctx, c.x, c.y, 9, 9, 'r') // close button
  for (let i = 0; i < 5; i++) {
    fill(ctx, c.x + 2 + i, c.y + 2 + i, 1, 1, 'w')
    fill(ctx, c.x + 6 - i, c.y + 2 + i, 1, 1, 'w')
  }
}
