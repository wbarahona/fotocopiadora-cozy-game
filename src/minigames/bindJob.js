// Binder minigame (spiral), like the real thing: square up the pages, pick them up (they turn
// so the left edge, the spine, faces down) and slide that edge into the binder's slot, pull
// the lever to punch, take them out (upright again, holes along the left edge), run the
// spiral along the holes, put on the clear front and the cardboard back, close.
import { sfx } from '../audio/audio.js'
import { fill, panel, button, buttonRect, contains, drawText, textWidth } from '../ui/draw.js'

const HEIGHT = 300
const HINTS = {
  align: 'Toque las hojas para emparejarlas.',
  insert: 'Meta las hojas en la ranura.',
  punch: 'Baje la palanca para perforar.',
  remove: 'Saque las hojas perforadas.',
  spiral: 'Ponga el espiral en los agujeros.',
  covers: 'Ponga la portada y la contraportada.',
  close: 'Cierre el espiral.',
  done: '¡Listo!',
}

export function createBindGame(screen, { pages, onDone }) {
  const W = screen.width
  const oy = Math.max(0, Math.floor((screen.height - HEIGHT) / 2))
  const SHEET = { w: 80, h: 92 }
  const TURNED = { w: SHEET.h, h: SHEET.w } // turned a quarter: the spine (left edge) at the bottom
  const home = { x: Math.floor((W - SHEET.w) / 2) + 6, y: oy + 30 } // where the pages sit on the table
  const machine = { x: 16, y: oy + 160, w: W - 32, h: 52 }
  const slot = { x: Math.floor((W - TURNED.w - 8) / 2), y: machine.y + 8, w: TURNED.w + 8, h: 5 } // the slot on top
  const inSlot = { x: slot.x + 4, y: slot.y + 4 - TURNED.h } // turned pages standing in the slot, spine inside
  const lever = { x: machine.x + machine.w - 22, y: machine.y - 26, w: 16, h: 30 }
  const spiralHome = { x: 12, y: oy + 30 } // the spiral waits on the left, upright like the spine
  const coverHome = { front: { x: 96, y: oy + 226, w: 40, h: 40 }, back: { x: 144, y: oy + 226, w: 40, h: 40 } }

  let step = 'align'
  let mess = 3 // taps left to square the stack
  let paper = { ...home }
  let lev = 0 // lever pulled 0..1
  let holes = false
  let spiral = { ...spiralHome }
  let spiralOn = false
  let front = false
  let back = false
  let drag = null // { what: 'paper' | 'lever' | 'spiral' | 'front' | 'back', ox, oy, x, y }
  let t = 0
  let time = 0
  let closeBtn = null

  // The pages are turned while you carry them to the slot, while they're in it and while you take them out.
  const turned = () => step === 'punch' || ((step === 'insert' || step === 'remove') && (drag?.what === 'paper' || step === 'remove'))
  const paperRect = () => ({ ...paper, ...(turned() ? TURNED : SHEET) })
  const spiralTarget = () => ({ x: paper.x - 6, y: paper.y })
  const near = (a, b, dx, dy) => Math.abs(a.x - b.x) < dx && Math.abs(a.y - b.y) < dy

  function pointer(e) {
    if (e.type === 'down') {
      if (step === 'align' && contains(paperRect(), e.x, e.y)) {
        sfx('tap')
        if (--mess <= 0) step = 'insert'
      } else if ((step === 'insert' || step === 'remove') && contains(paperRect(), e.x, e.y)) drag = { what: 'paper', ox: e.x - paper.x, oy: e.y - paper.y }
      else if (step === 'punch' && contains({ ...lever, y: lever.y + lev * 30 }, e.x, e.y)) drag = { what: 'lever', y0: e.y }
      else if (step === 'spiral' && contains({ ...spiral, w: 12, h: SHEET.h }, e.x, e.y)) drag = { what: 'spiral', ox: e.x - spiral.x, oy: e.y - spiral.y }
      else if (step === 'covers') {
        for (const which of ['front', 'back']) {
          const c = coverHome[which]
          if (!(which === 'front' ? front : back) && contains(c, e.x, e.y)) drag = { what: which, ox: e.x - c.x, oy: e.y - c.y, x: e.x, y: e.y }
        }
      } else if (step === 'close' && closeBtn && contains(closeBtn, e.x, e.y)) {
        step = 'done'
        t = 0
        sfx('tap')
      }
    } else if (e.type === 'move' && drag) {
      if (drag.what === 'lever') lev = Math.min(1, Math.max(0, (e.y - drag.y0) / 30))
      else if (drag.what === 'paper') paper = { x: e.x - drag.ox, y: e.y - drag.oy }
      else if (drag.what === 'spiral') spiral = { x: e.x - drag.ox, y: e.y - drag.oy }
      else Object.assign(drag, { x: e.x, y: e.y })
    } else if (e.type === 'up' && drag) {
      if (drag.what === 'paper' && step === 'insert') {
        // Into the slot: they drop in standing, the spine inside the machine.
        if (near(paper, inSlot, 30, 40)) {
          paper = { ...inSlot }
          step = 'punch'
          sfx('tap')
        } else paper = { ...home }
      } else if (drag.what === 'paper' && step === 'remove') {
        // Out of the slot, back on the table (anywhere above the machine).
        if (paper.y + TURNED.h < machine.y - 2) {
          paper = { ...home }
          step = 'spiral'
          sfx('tap')
        } else paper = { ...inSlot }
      } else if (drag.what === 'lever') {
        if (lev > 0.8) {
          holes = true
          step = 'remove'
          sfx('punch')
        }
        lev = 0
      } else if (drag.what === 'spiral') {
        if (near(spiral, spiralTarget(), 14, 24)) {
          spiral = spiralTarget()
          spiralOn = true
          step = 'covers'
          sfx('tap')
        } else spiral = { ...spiralHome }
      } else if (contains(paperRect(), e.x, e.y)) {
        // A cover dropped on the pages.
        if (drag.what === 'front') front = true
        else back = true
        sfx('tap')
        if (front && back) step = 'close'
      }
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

  function drawPages(ctx) {
    const { x, y } = paper
    if (turned()) {
      // Turned a quarter: lines run up and down, the spine (with holes once punched) at the bottom.
      for (let i = 3; i >= 0; i--) panel(ctx, x + i, y - i, TURNED.w, TURNED.h, 'w')
      for (let i = 0; i < 7; i++) fill(ctx, x + 16 + i * 9, y + 10, 1, TURNED.h - (i % 2 ? 28 : 20), 'G')
      if (holes) for (let hx = x + 5; hx < x + TURNED.w - 4; hx += 6) fill(ctx, hx, y + TURNED.h - 5, 2, 2, 'k')
      return
    }
    if (back) panel(ctx, x + 2, y + 2, SHEET.w, SHEET.h, 'O') // cardboard back
    for (let i = 3; i >= 0; i--) {
      const off = mess > 0 ? ((i * 3 * mess) % 7) - 3 : 0
      panel(ctx, x + off + i, y - i, SHEET.w, SHEET.h, 'w')
    }
    for (let i = 0; i < 7; i++) fill(ctx, x + 10, y + 16 + i * 9, SHEET.w - (i % 2 ? 28 : 20), 1, 'G')
    drawText(ctx, `${pages} pág.`, x + 12, y + 4, 'B', { bold: true })
    if (holes) for (let hy = y + 5; hy < y + SHEET.h - 4; hy += 6) fill(ctx, x + 3, hy, 2, 2, 'k') // punched along the spine
    if (front) {
      ctx.globalAlpha = 0.35
      fill(ctx, x, y, SHEET.w, SHEET.h, 'c') // clear front cover
      ctx.globalAlpha = 1
    }
  }

  // An upright coil of rings, the length of the spine.
  function drawSpiral(ctx, x, y) {
    for (let i = 0; i < SHEET.h; i += 6) {
      fill(ctx, x + 2, y + i + 2, 9, 3, spiralOn && step === 'done' ? 'B' : 'b')
      fill(ctx, x + 6, y + i + 2, 1, 3, 'k')
    }
  }

  function draw(ctx) {
    fill(ctx, 0, 0, W, screen.height, 'k')
    const hint = HINTS[step] ?? ''
    drawText(ctx, hint, Math.floor((W - textWidth(hint)) / 2), oy + 6, 'w')
    fill(ctx, 0, oy + 140, W, 160, 'O') // table
    fill(ctx, 0, oy + 140, W, 2, 'l')

    // Pages in the slot are drawn first, so the machine's front hides their bottom edge.
    const inMachine = step === 'punch' || (step === 'remove' && drag?.what !== 'paper')
    if (inMachine) drawPages(ctx)

    // Binder machine: the slot on top (blinking while it waits for the pages) and the lever.
    panel(ctx, machine.x, machine.y + 10, machine.w, machine.h - 10, 'K')
    fill(ctx, machine.x + 1, machine.y + 4, machine.w - 2, 8, 'g')
    fill(ctx, slot.x, slot.y, slot.w, slot.h, step === 'insert' && Math.floor(time * 2.5) % 2 ? 'y' : 'k')
    fill(ctx, lever.x + 6, lever.y + lev * 30, 4, 30 - lev * 30 + 6, 'g')
    panel(ctx, lever.x, lever.y + lev * 30 - 4, lever.w, 8, step === 'punch' && Math.floor(time * 2.5) % 2 ? 'y' : 'r')

    if (!inMachine) drawPages(ctx)

    // The spiral (in its spot, in your hand, or on the holes).
    if (step !== 'align' || spiralOn) drawSpiral(ctx, spiral.x, spiral.y)

    // Covers to drag onto the pages.
    for (const which of ['front', 'back']) {
      if (which === 'front' ? front : back) continue
      const c = coverHome[which]
      const held = drag?.what === which
      const x = held ? drag.x - drag.ox : c.x, y = held ? drag.y - drag.oy : c.y
      panel(ctx, x, y, c.w, c.h, which === 'front' ? 'c' : 'O')
      if (!held) {
        const lines = which === 'front' ? ['Portada'] : ['Contra-', 'portada']
        lines.forEach((l, i) => drawText(ctx, l, x + Math.floor((c.w - textWidth(l)) / 2), y + c.h + 2 + i * 9, 'w'))
      }
    }

    closeBtn = null
    if (step === 'close') {
      closeBtn = buttonRect('Cerrar espiral', 0, oy + 278)
      closeBtn.x = Math.floor((W - closeBtn.w) / 2)
      button(ctx, closeBtn, 'v')
    }
  }

  return {
    pointer,
    update,
    draw,
    inspect: () => ({ step, paper, home, inSlot, slot, machine, lever, spiral, spiralHome, spiralTarget: spiralTarget(), covers: coverHome, closeBtn }),
  }
}
