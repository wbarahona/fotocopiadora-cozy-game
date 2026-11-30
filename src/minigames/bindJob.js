// Binder minigame (spiral): square up the pages, pull the lever to punch, put the spiral on,
// add the clear front and cardboard back covers, close the spiral.
import { sfx } from '../audio/audio.js'
import { fill, panel, button, buttonRect, contains, drawText, textWidth } from '../ui/draw.js'

const HEIGHT = 300
const HINTS = {
  align: 'Toque las hojas para emparejarlas.',
  punch: 'Baje la palanca para perforar.',
  spiral: 'Arrastre el espiral a las hojas.',
  covers: 'Ponga las dos tapas.',
  close: 'Cierre el espiral.',
  done: '¡Listo!',
}

export function createBindGame(screen, { pages, onDone }) {
  const W = screen.width
  const oy = Math.max(0, Math.floor((screen.height - HEIGHT) / 2))
  const stack = { x: 60, y: oy + 40, w: 80, h: 100 }
  const machine = { x: 16, y: oy + 168, w: W - 32, h: 52 }
  const lever = { x: machine.x + machine.w - 22, y: machine.y - 26, w: 16, h: 30 }
  const spiralHome = { x: 18, y: oy + 40 }
  const covers = { front: { x: 40, y: oy + 236, w: 50, h: 40 }, back: { x: 104, y: oy + 236, w: 50, h: 40 } }

  let step = 'align'
  let mess = 3 // taps left to square the stack
  let lev = 0 // lever pulled 0..1
  let holes = false
  let spiral = { ...spiralHome }
  let spiralOn = false
  let front = false
  let back = false
  let drag = null
  let t = 0
  let time = 0
  let closeBtn = null

  function pointer(e) {
    if (e.type === 'down') {
      if (step === 'align' && contains(stack, e.x, e.y)) {
        if (--mess <= 0) step = 'punch'
      } else if (step === 'punch' && contains({ ...lever, y: lever.y + lev * 30 }, e.x, e.y)) drag = { what: 'lever', y0: e.y }
      else if (step === 'spiral' && contains({ ...spiral, w: 12, h: stack.h }, e.x, e.y)) drag = { what: 'spiral', ox: e.x - spiral.x, oy: e.y - spiral.y }
      else if (step === 'covers') {
        if (contains(covers.front, e.x, e.y)) front = true
        if (contains(covers.back, e.x, e.y)) back = true
        if (front && back) step = 'close'
      } else if (step === 'close' && closeBtn && contains(closeBtn, e.x, e.y)) {
        step = 'done'
        t = 0
      }
    } else if (e.type === 'move' && drag) {
      if (drag.what === 'lever') lev = Math.min(1, Math.max(0, (e.y - drag.y0) / 30))
      else spiral = { x: e.x - drag.ox, y: e.y - drag.oy }
    } else if (e.type === 'up' && drag) {
      if (drag.what === 'lever') {
        if (lev > 0.8) {
          holes = true
          step = 'spiral'
          sfx('punch')
        }
        lev = 0
      } else if (Math.abs(spiral.x - (stack.x - 6)) < 16 && Math.abs(spiral.y - stack.y) < 24) {
        spiral = { x: stack.x - 6, y: stack.y }
        spiralOn = true
        step = 'covers'
      } else spiral = { ...spiralHome }
      drag = null
    }
  }

  function update(dt) {
    time += dt
    if (step === 'done' && (t += dt) > 0.7) {
      step = 'finished'
      onDone()
    }
  }

  function draw(ctx) {
    fill(ctx, 0, 0, W, screen.height, 'k')
    const hint = HINTS[step] ?? ''
    drawText(ctx, hint, Math.floor((W - textWidth(hint)) / 2), oy + 6, 'w')
    fill(ctx, 0, oy + 150, W, 150, 'O') // table
    fill(ctx, 0, oy + 150, W, 2, 'l')

    // The stack of pages (messy until squared), with holes and covers once done.
    if (back) panel(ctx, stack.x + 2, stack.y + 2, stack.w, stack.h, 'O')
    for (let i = 3; i >= 0; i--) {
      const off = mess > 0 ? (i * 3 * mess) % 7 - 3 : 0
      panel(ctx, stack.x + off + i, stack.y - i, stack.w, stack.h, 'w')
    }
    for (let i = 0; i < 8; i++) fill(ctx, stack.x + 12, stack.y + 14 + i * 9, stack.w - (i % 2 ? 30 : 22), 1, 'G')
    drawText(ctx, `${pages} pág.`, stack.x + 14, stack.y + 4, 'B', { bold: true })
    if (holes) for (let y = stack.y + 6; y < stack.y + stack.h - 4; y += 6) fill(ctx, stack.x + 3, y, 2, 2, 'k')
    if (front) {
      ctx.globalAlpha = 0.35
      fill(ctx, stack.x, stack.y, stack.w, stack.h, 'c')
      ctx.globalAlpha = 1
    }

    // Binder machine with its lever.
    panel(ctx, machine.x, machine.y, machine.w, machine.h, 'K')
    fill(ctx, machine.x + 10, machine.y + 10, machine.w - 50, 6, 'k')
    fill(ctx, lever.x + 6, lever.y + lev * 30, 4, 30 - lev * 30 + 6, 'g')
    panel(ctx, lever.x, lever.y + lev * 30 - 4, lever.w, 8, step === 'punch' && Math.floor(time * 2.5) % 2 ? 'y' : 'r')

    // Spiral: a coil of rings.
    const sx = spiral.x, sy = spiral.y
    for (let y = 0; y < stack.h; y += 6) {
      fill(ctx, sx + 2, sy + y, 8, 3, spiralOn && step === 'done' ? 'B' : 'b')
      fill(ctx, sx + 2, sy + y + 3, 2, 1, 'k')
    }

    // Covers to tap.
    if (step === 'covers' || step === 'spiral' || step === 'punch' || step === 'align') {
      if (!front) {
        panel(ctx, covers.front.x, covers.front.y, covers.front.w, covers.front.h, 'c')
        drawText(ctx, 'Tapa', covers.front.x + 10, covers.front.y + 14, 'B')
      }
      if (!back) {
        panel(ctx, covers.back.x, covers.back.y, covers.back.w, covers.back.h, 'O')
        drawText(ctx, 'Cartón', covers.back.x + 6, covers.back.y + 14, 'w')
      }
    }
    closeBtn = null
    if (step === 'close') {
      closeBtn = buttonRect('Cerrar espiral', 0, oy + 250)
      closeBtn.x = Math.floor((W - closeBtn.w) / 2)
      button(ctx, closeBtn, 'v')
    }
  }

  return { pointer, update, draw, inspect: () => ({ step, stack, lever, spiral, spiralHome, covers, closeBtn }) }
}
