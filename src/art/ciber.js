// The ciber's compu (desk and monitor), the chair, and what its screen
// shows up close in Control Ciber. All original.
import { paint, flipX } from '../engine/sprite.js'
import { fill, panel, drawText, textWidth } from '../ui/draw.js'

// By where the customer looks: 'up' (middle of the floor), 'left' / 'right' (against that
// wall, seen from the side), 'down' (against the front wall: we see the monitor's back).
const COMPU_UP = paint(16, 26, (g) => {
  g.box(0, 11, 16, 6, 'l') // desk top
  g.hline(1, 12, 14, 'u')
  g.box(0, 16, 16, 10, 'o') // desk front
  g.hline(1, 24, 14, 'O')
  g.box(2, 0, 12, 9, 'K')
  g.rect(3, 1, 10, 7, 'N')
  g.rect(6, 9, 4, 1, 'K')
  g.box(5, 10, 6, 2, 'K')
  g.box(2, 13, 9, 3, 'G') // keyboard
  g.box(12, 13, 3, 3, 'g') // mouse
})
const COMPU_LEFT = paint(16, 26, (g) => {
  g.box(0, 7, 16, 12, 'l') // desk top, deeper from the side
  g.hline(1, 8, 14, 'u')
  g.box(0, 18, 16, 8, 'o')
  g.hline(1, 24, 14, 'O')
  g.box(1, 2, 5, 9, 'K') // the monitor's back
  g.box(5, 0, 4, 13, 'K') // its frame
  g.rect(7, 1, 2, 11, 'N') // the screen, at an angle
  g.box(4, 12, 4, 2, 'K')
  g.box(10, 9, 5, 7, 'G') // keyboard
  g.vline(12, 10, 5, 'g')
})
const COMPU_DOWN = paint(16, 26, (g) => {
  g.box(0, 9, 16, 7, 'l')
  g.hline(1, 10, 14, 'u')
  g.box(0, 15, 16, 11, 'o')
  g.hline(1, 24, 14, 'O')
  g.box(3, 3, 10, 9, 'K') // the monitor from behind
  g.hline(5, 6, 6, 'g')
  g.hline(5, 8, 6, 'g')
  g.rect(6, 12, 4, 1, 'k')
})
export const COMPU = { up: COMPU_UP, left: COMPU_LEFT, right: flipX(COMPU_LEFT), down: COMPU_DOWN }
// The monitor's glass in each sprite (from behind, only a strip of light over the top).
export const SCREEN = {
  up: { x: 3, y: 1, w: 10, h: 7 },
  left: { x: 7, y: 1, w: 2, h: 11 },
  right: { x: 7, y: 1, w: 2, h: 11 },
  down: { x: 4, y: 3, w: 8, h: 1 },
}
// The chair, and the part of it drawn over whoever is sitting (none from the front).
const CHAIR_UP = paint(16, 16, (g) => {
  g.box(3, 1, 10, 6, 'b')
  g.box(3, 5, 10, 8, 'B')
  g.hline(4, 6, 8, 'b')
  g.rect(7, 13, 2, 2, 'k')
  g.hline(4, 15, 8, 'k')
})
const CHAIR_LEFT = paint(16, 18, (g) => {
  g.box(3, 8, 10, 5, 'b') // seat
  g.box(11, 1, 4, 12, 'B') // back
  g.rect(7, 13, 2, 4, 'k')
  g.hline(4, 17, 8, 'k')
})
const CHAIR_DOWN = paint(16, 18, (g) => {
  g.box(3, 0, 10, 9, 'B')
  g.hline(4, 1, 8, 'b')
  g.box(3, 8, 10, 5, 'b')
  g.rect(7, 13, 2, 4, 'k')
  g.hline(4, 17, 8, 'k')
})
export const CHAIR = { up: CHAIR_UP, left: CHAIR_LEFT, right: flipX(CHAIR_LEFT), down: CHAIR_DOWN }
const BACK_UP = paint(16, 11, (g) => {
  g.box(3, 0, 10, 8, 'B')
  g.hline(4, 1, 8, 'b')
  g.rect(7, 8, 2, 2, 'k')
  g.hline(4, 10, 8, 'k')
})
const BACK_LEFT = paint(16, 18, (g) => {
  g.box(12, 3, 3, 11, 'B')
  g.rect(7, 14, 2, 3, 'k')
  g.hline(4, 17, 8, 'k')
})
export const CHAIR_BACK = { up: BACK_UP, left: BACK_LEFT, right: flipX(BACK_LEFT), down: null }
// A musical note floating from a noisy compu.
export const NOTE = paint(7, 8, (g) => {
  g.rect(2, 0, 4, 2, 'k')
  g.vline(2, 0, 6, 'k')
  g.vline(5, 0, 5, 'k')
  g.rect(0, 5, 3, 2, 'k')
  g.rect(3, 4, 3, 2, 'k')
})

// A session's little screen in the shop: one color per thing they do.
export const GLOW = { paginas: 'E', web: 'w', tarea: 'f', chat: 'c', musica: 'P', juego: 'x' }

// Someone's screen inside the rectangle r. what: an activity, 'libre', 'fin' or 'cortada'.
export function drawScreen(ctx, r, what, time) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(r.x, r.y, r.w, r.h)
  ctx.clip()
  const box = (x, y, w, h, c) => fill(ctx, r.x + x, r.y + y, w, h, c)
  const text = (s, x, y, c, bold) => drawText(ctx, s, r.x + x, r.y + y, c, { bold })
  const center = (s, y, c) => text(s, Math.floor((r.w - textWidth(s, { bold: true })) / 2), y, c, true)
  const step = Math.floor(time * 2)
  if (what === 'libre') {
    box(0, 0, r.w, r.h, 'C')
    center('Ciber', Math.floor(r.h / 2) - 12, 'w')
    center('Libre', Math.floor(r.h / 2) + 2, 'w')
  } else if (what === 'fin') {
    box(0, 0, r.w, r.h, 'k')
    center('Fin del tiempo', Math.floor(r.h / 2) - 6, 'r')
  } else if (what === 'cortada') {
    box(0, 0, r.w, r.h, 'k')
    center('Sesión', Math.floor(r.h / 2) - 12, 'r')
    center('terminada', Math.floor(r.h / 2), 'r')
  } else if (what === 'paginas') {
    // A browser on a page that's all big censor blocks: plain colors by position, no picture behind.
    box(0, 0, r.w, r.h, 'R')
    box(0, 0, r.w, 11, 'G')
    box(14, 2, r.w - 18, 7, 'w')
    box(3, 3, 7, 5, 'r')
    const B = 12
    for (let j = 0; j * B < r.h - 16; j++)
      for (let i = 0; i * B < r.w - 12; i++) box(6 + i * B, 14 + j * B, B, B, ['E', 's', 'L', 'p', 'S', 'P'][(i * 5 + j * 3 + i * j + Math.floor(step / 2) * 2) % 6])
    box(0, Math.floor(r.h / 2) - 4, r.w, 15, 'k')
    center('CENSURADO', Math.floor(r.h / 2) - 2, 'w')
  } else if (what === 'web') {
    box(0, 0, r.w, r.h, 'w')
    box(0, 0, r.w, 11, 'G')
    box(14, 2, r.w - 18, 7, 'w') // address bar
    box(3, 3, 7, 5, 'b')
    box(6, 16, r.w - 12, 12, 'v')
    text('Noticias', 10, 17, 'w', true)
    const off = step % 12
    for (let i = 0; i < 9; i++) {
      const y = 33 + i * 14 - off * 2
      if (y < 30) continue
      box(6, y, 18, 10, ['y', 'i', 'c'][i % 3])
      box(28, y + 1, r.w - 40, 2, 'B')
      box(28, y + 5, r.w - 48, 1, 'g')
      box(28, y + 8, r.w - 44, 1, 'g')
    }
  } else if (what === 'tarea') {
    box(0, 0, r.w, r.h, 'G')
    box(0, 0, r.w, 10, 'b')
    text('Tarea', 4, 0, 'w', true)
    box(12, 14, r.w - 24, r.h, 'w')
    box(18, 19, r.w - 60, 3, 'k')
    const n = (step % 60) / 10 // typing
    for (let i = 0; i < 6; i++) box(18, 27 + i * 7, Math.round((r.w - 36) * Math.min(1, Math.max(0, n - i))), 1, 'K')
  } else if (what === 'chat') {
    box(0, 0, r.w, r.h, 'f')
    box(0, 0, r.w, 11, 'T')
    text('Chat', 4, 0, 'k', true)
    const shown = 1 + (step % 8)
    for (let i = 0; i < Math.min(shown, 5); i++) {
      const w = [52, 40, 60, 34, 48][i]
      panel(ctx, r.x + (i % 2 ? r.w - w - 5 : 5), r.y + 15 + i * 13, w, 10, i % 2 ? 'x' : 'w')
      box((i % 2 ? r.w - w - 5 : 5) + 4, 19 + i * 13, w - 12, 1, 'K')
    }
  } else if (what === 'musica') {
    box(0, 0, r.w, r.h, 'k')
    box(0, 0, r.w, 11, 'R')
    text('Rokola', 4, 0, 'w', true)
    for (let i = 0; i < 14; i++) {
      const h = 3 + Math.round(Math.abs(Math.sin(time * 5 + i * 1.7)) * 20)
      box(6 + i * 7, 44 - h, 5, h, i % 3 ? 'v' : 'y')
    }
    box(6, 48, r.w - 12, 2, 'K')
    box(6, 48, Math.round((r.w - 12) * ((time / 20) % 1)), 2, 'r')
    for (let i = 0; i < 3; i++) {
      box(6, 54 + i * 8, r.w - 12, 6, Math.floor(time / 20) % 3 === i ? 'B' : 'K')
      box(9, 56 + i * 8, 40 + i * 9, 1, 'G')
    }
  } else if (what === 'juego') {
    // A little original game: a star ship dodging and shooting bugs.
    box(0, 0, r.w, r.h, 'N')
    for (let i = 0; i < 16; i++) box((i * 37) % r.w, Math.floor((i * 23 + time * 30) % r.h), 1, 1, 'G')
    const px = Math.round(r.w / 2 + Math.sin(time * 1.6) * (r.w / 3))
    for (let i = 0; i < 4; i++) {
      const bx = Math.round(12 + i * 26 + Math.sin(time * 2 + i) * 6)
      const by = Math.floor((time * 14 + i * 19) % (r.h - 14)) + 10
      box(bx, by, 7, 5, ['r', 'v', 'y', 'i'][i])
      box(bx - 1, by + 5, 2, 2, 'w')
      box(bx + 6, by + 5, 2, 2, 'w')
    }
    for (let i = 0; i < 3; i++) box(px + 3, Math.floor(r.h - 14 - ((time * 60 + i * 24) % (r.h - 14))), 1, 4, 'y')
    box(px, r.h - 9, 7, 5, 'c')
    box(px + 2, r.h - 12, 3, 3, 'w')
    text(String(Math.floor(time * 10) % 10000).padStart(4, '0'), 4, 0, 'w', true)
  }
  ctx.restore()
}
