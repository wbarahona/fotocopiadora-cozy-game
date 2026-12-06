// The visual cues of every minigame: a flashing yellow contour on what to touch, a flashing
// green dashed one where it goes (solid when you can let go there), and an arrow for pulls.
//
// Each minigame has guide(), which must answer for every step:
//   { touch: [rects], goal: [rects], over, dragging, arrow: 'up' | 'down' | 'left' | 'right' }
//   or { busy: true } while there's nothing to do (copying, a paper sliding...).
// On by default; the ☰ menu's "Ayudas" turns them off.
import { PALETTE } from '../art/palette.js'

const KEY = 'historia-de-fotocopias:ayudas'
let on = null

export function helpOn() {
  if (on === null) {
    try {
      on = localStorage.getItem(KEY) !== 'no'
    } catch {
      on = true
    }
  }
  return on
}

export function setHelp(value) {
  on = value
  try {
    localStorage.setItem(KEY, value ? 'si' : 'no')
  } catch {
    // not kept; fine
  }
}

// The flashing rhythm, the same everywhere: on most of the time, off for a moment.
export const flashOn = (time) => (time * 1.8) % 1 < 0.62

// A 2px contour just outside the rect, with dark edges so it shows on any background.
function contour(ctx, r, color, dashed, time) {
  const x = Math.round(r.x) - 3, y = Math.round(r.y) - 3, w = Math.round(r.w) + 6, h = Math.round(r.h) + 6
  const ring = (d, size, c) => {
    ctx.fillStyle = PALETTE[c]
    ctx.fillRect(x + d, y + d, w - d * 2, size)
    ctx.fillRect(x + d, y + h - d - size, w - d * 2, size)
    ctx.fillRect(x + d, y + d, size, h - d * 2)
    ctx.fillRect(x + w - d - size, y + d, size, h - d * 2)
  }
  ring(-1, 4, 'k')
  if (!dashed) return ring(0, 2, color)
  // Dashes marching around.
  ctx.fillStyle = PALETTE[color]
  const shift = Math.floor(time * 12) % 8
  for (let i = -shift; i < w; i += 8) {
    const a = Math.max(0, i), b = Math.min(w, i + 5)
    if (b <= a) continue
    ctx.fillRect(x + a, y, b - a, 2)
    ctx.fillRect(x + w - b, y + h - 2, b - a, 2)
  }
  for (let i = -shift; i < h; i += 8) {
    const a = Math.max(0, i), b = Math.min(h, i + 5)
    if (b <= a) continue
    ctx.fillRect(x + w - 2, y + a, 2, b - a)
    ctx.fillRect(x, y + h - b, 2, b - a)
  }
}

function drawArrow(ctx, r, dir, time) {
  const cx = Math.round(r.x + r.w / 2), cy = Math.round(r.y + r.h / 2)
  const bob = Math.round(Math.abs(Math.sin(time * 5)) * 4)
  for (const [grow, color] of [[1, 'k'], [0, 'y']])
    for (let i = 0; i < 6; i++) {
      const half = 5 - i + grow
      ctx.fillStyle = PALETTE[color]
      if (dir === 'left' || dir === 'right') {
        // Sideways: just outside the rect's left (or right) edge, pointing that way.
        const x = dir === 'right' ? Math.round(r.x + r.w) + 6 + bob + i : Math.round(r.x) - 7 - bob - i
        ctx.fillRect(Math.max(0, x) - grow, cy - half, 1 + grow * 2, half * 2)
      } else {
        const y = dir === 'down' ? Math.round(r.y + r.h) + 6 + bob + i : Math.round(r.y) - 7 - bob - i
        ctx.fillRect(cx - half, y - grow, half * 2, 1 + grow * 2)
      }
    }
}

export function drawGuide(ctx, g, time) {
  if (!g || g.busy || !helpOn()) return
  const flash = flashOn(time)
  if (g.goal && (g.dragging || flash)) for (const r of g.goal) contour(ctx, r, 'x', !(g.dragging && g.over), time)
  if (g.dragging) return
  if (flash) for (const r of g.touch ?? []) contour(ctx, r, 'y', false, time)
  if (g.arrow && g.touch?.length) drawArrow(ctx, g.touch[0], g.arrow, time)
}
