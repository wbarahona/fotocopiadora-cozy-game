// Binder minigame (spiral), like the real thing: square up the pages, put on the clear front
// and the cardboard back, pick it all up (it turns so the left edge, the spine, faces down)
// and push that edge down into the binder's slot, pull the lever to punch, pull it out
// (upright again, holes along the left edge), run the spiral along the holes, close.
// The automatic one (model.auto, Felos) does both in the machine: red lever to punch, blue lever
// to set the spiral, and the book comes out bound.
import { sfx } from '../audio/audio.js'
import { brandLogo } from '../art/brands.js'
import { drawSprite } from '../engine/sprite.js'
import { fill, panel, button, buttonRect, contains, drawText, textWidth } from '../ui/draw.js'

const HEIGHT = 300
const DEPTH = 12 // how far the spine goes into the slot (deeper than the holes)
const SHAKE = 0.35 // seconds
const HINTS = {
  align: 'Toque las hojas para emparejarlas.',
  covers: 'Ponga la portada y la contraportada.',
  insert: 'Empuje las hojas en la ranura.',
  punch: 'Baje la palanca para perforar.',
  remove: 'Saque las hojas perforadas.',
  spiral: 'Ponga el espiral en los agujeros.',
  close: 'Cierre el espiral.',
  done: '¡Listo!',
}
const AUTO_HINTS = { punch: 'Baje la palanca roja para perforar.', bind: 'Baje la palanca azul para el espiral.', remove: 'Saque el libro ya encuadernado.' }

// model: the binder (the Chinese one has its logo on the front and rattles).
export function createBindGame(screen, { pages, model, onDone }) {
  const W = screen.width
  const oy = Math.max(0, Math.floor((screen.height - HEIGHT) / 2))
  const SHEET = { w: 80, h: 92 }
  const TURNED = { w: SHEET.h, h: SHEET.w } // turned a quarter: the spine (left edge) at the bottom
  const home = { x: Math.floor((W - SHEET.w) / 2) + 6, y: oy + 30 } // where the pages sit on the table
  const machine = { x: 16, y: oy + 160, w: W - 32, h: 52 }
  const slot = { x: Math.floor((W - TURNED.w - 12) / 2), y: machine.y + 8, w: TURNED.w + 12, h: 4 } // the slot on top
  const lip = slot.y + slot.h - 1 // whatever goes below the slot's front lip is inside the machine
  const entry = { x: slot.x + 4, y: lip - TURNED.h } // turned pages with the spine right at the slot
  const inSlot = { x: entry.x, y: entry.y + DEPTH } // pushed all the way in
  const lever = { x: machine.x + machine.w - 22, y: machine.y - 26, w: 16, h: 30 }
  const auto = Boolean(model?.auto)
  const blue = { ...lever, x: machine.x + 6 } // the automatic one's spiral lever, left of the slot
  const spiralHome = { x: 12, y: oy + 30 } // the spiral waits on the left, upright like the spine
  const coverHome = { front: { x: 96, y: oy + 226, w: 40, h: 40 }, back: { x: 144, y: oy + 226, w: 40, h: 40 } }

  let step = 'align'
  let mess = 3 // taps left to square the stack
  let paper = { ...home }
  let lev = 0 // lever pulled 0..1
  let blev = 0 // the blue lever (automatic binder)
  let holes = false
  let spiral = { ...spiralHome }
  let spiralOn = false
  let front = false
  let back = false
  let drag = null // { what: 'paper' | 'lever' | 'spiral' | 'front' | 'back', ox, oy, x, y }
  let t = 0
  let time = 0
  let engaged = false // the spine is in the slot: the pages only slide up and down
  const logo = brandLogo(model?.brand)
  let rattle = 0 // seconds left shaking after punching
  let shake = 0 // the spiral says no until it's its turn
  let closeBtn = null

  // The pages are turned while you carry them to the slot, while they're in it and while you take them out.
  const turned = () => engaged || ((step === 'insert' || step === 'remove') && drag?.what === 'paper')
  const paperRect = () => ({ ...paper, ...(turned() ? TURNED : SHEET) })
  const spiralTarget = () => ({ x: paper.x - 6, y: paper.y })
  const near = (a, b, dx, dy) => Math.abs(a.x - b.x) < dx && Math.abs(a.y - b.y) < dy

  // Carry the pages; over the slot they line up with it and can only be pushed in or pulled out.
  function movePaper(x, y) {
    if (engaged) engaged = y >= entry.y - 4
    else engaged = Math.abs(x - entry.x) < 24 && y >= entry.y
    if (!engaged) {
      paper = { x, y }
      return
    }
    paper = { x: entry.x, y: Math.min(inSlot.y, Math.max(entry.y, y)) }
    if (step === 'insert' && paper.y === inSlot.y) {
      step = 'punch' // it hit the bottom
      drag = null
      sfx('tap')
    }
  }

  function pointer(e) {
    if (e.type === 'down') {
      if (step === 'align' && contains(paperRect(), e.x, e.y)) {
        sfx('tap')
        if (--mess <= 0) step = 'covers'
      } else if ((step === 'insert' || step === 'remove') && contains(paperRect(), e.x, e.y) && !(engaged && e.y > lip)) {
        // Upright pages are taller than turned ones: keep the finger on them.
        drag = { what: 'paper', ox: e.x - paper.x, oy: Math.min(e.y - paper.y, TURNED.h - 4) }
      }
      else if (step === 'punch' && contains({ ...lever, y: lever.y + lev * 30 - 4, h: lever.h + 4 }, e.x, e.y)) drag = { what: 'lever', y0: e.y }
      else if (auto && step === 'bind' && contains({ ...blue, y: blue.y + blev * 30 - 4, h: blue.h + 4 }, e.x, e.y)) drag = { what: 'blue', y0: e.y }
      else if (auto && (step === 'punch' || step === 'bind') && contains({ ...(step === 'punch' ? blue : lever), y: lever.y - 4, h: lever.h + 4 }, e.x, e.y)) {
        sfx('nope') // the other lever first
        shake = SHAKE
      } else if (!auto && !spiralOn && contains({ ...spiral, w: 12, h: SHEET.h }, e.x, e.y)) {
        if (step !== 'spiral') {
          shake = SHAKE
          sfx('nope')
        } else drag = { what: 'spiral', ox: e.x - spiral.x, oy: e.y - spiral.y }
      }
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
      else if (drag.what === 'blue') blev = Math.min(1, Math.max(0, (e.y - drag.y0) / 30))
      else if (drag.what === 'paper') movePaper(e.x - drag.ox, e.y - drag.oy)
      else if (drag.what === 'spiral') spiral = { x: e.x - drag.ox, y: e.y - drag.oy }
      else Object.assign(drag, { x: e.x, y: e.y })
    } else if (e.type === 'up' && drag) {
      if (drag.what === 'paper') {
        // Let go halfway in the slot: they stay there. Anywhere else: back on the table.
        if (!engaged) {
          paper = { ...home }
          if (step === 'remove') {
            sfx('tap')
            if (auto) {
              step = 'done' // out it comes, bound
              t = 0
            } else step = 'spiral'
          }
        }
      } else if (drag.what === 'lever') {
        if (lev > 0.8) {
          holes = true
          step = auto ? 'bind' : 'remove'
          sfx('punch')
          if (model?.rattle) rattle = 0.5
        }
        lev = 0
      } else if (drag.what === 'blue') {
        if (blev > 0.8) {
          spiralOn = true // the machine runs the spiral through the holes and closes it
          step = 'remove'
          sfx('punch')
        }
        blev = 0
      } else if (drag.what === 'spiral') {
        if (near(spiral, spiralTarget(), 14, 24)) {
          spiral = spiralTarget()
          spiralOn = true
          step = 'close'
          sfx('tap')
        } else spiral = { ...spiralHome }
      } else if (contains(paperRect(), e.x, e.y)) {
        // A cover dropped on the pages.
        if (drag.what === 'front') front = true
        else back = true
        sfx('tap')
        if (front && back) step = 'insert'
      }
      drag = null
    }
  }

  function update(dt) {
    time += dt
    shake = Math.max(0, shake - dt)
    rattle = Math.max(0, rattle - dt)
    if (step === 'done' && (t += dt) > 0.7) {
      step = 'finished'
      onDone()
    }
  }

  // The clear front cover, over the pages.
  function drawFront(ctx) {
    if (!front) return
    const r = paperRect()
    ctx.globalAlpha = 0.35
    fill(ctx, r.x, r.y, r.w, r.h, 'c')
    ctx.globalAlpha = 1
  }

  function drawPages(ctx) {
    const { x, y } = paper
    const { w, h } = paperRect()
    if (back) panel(ctx, x + 5, y - 5, w, h, 'O') // cardboard back, behind the pages
    if (turned()) {
      // Turned a quarter: lines run up and down, the spine (with holes once punched) at the bottom.
      for (let i = 3; i >= 0; i--) panel(ctx, x + i, y - i, TURNED.w, TURNED.h, 'w')
      for (let i = 0; i < 7; i++) fill(ctx, x + 16 + i * 9, y + 10, 1, TURNED.h - (i % 2 ? 28 : 20), 'G')
      drawFront(ctx)
      if (holes) for (let hx = x + 5; hx < x + TURNED.w - 4; hx += 6) fill(ctx, hx, y + TURNED.h - 5, 2, 2, 'k')
      if (auto && spiralOn) for (let i = 0; i < TURNED.w; i += 6) fill(ctx, x + i + 2, y + TURNED.h - 8, 3, 9, 'b') // the spiral along the spine
      return
    }
    for (let i = 3; i >= 0; i--) {
      const off = mess > 0 ? ((i * 3 * mess) % 7) - 3 : 0
      panel(ctx, x + off + i, y - i, SHEET.w, SHEET.h, 'w')
    }
    for (let i = 0; i < 7; i++) fill(ctx, x + 10, y + 16 + i * 9, SHEET.w - (i % 2 ? 28 : 20), 1, 'G')
    drawText(ctx, `${pages} pág.`, x + 12, y + 4, 'B', { bold: true })
    drawFront(ctx)
    if (holes) for (let hy = y + 5; hy < y + SHEET.h - 4; hy += 6) fill(ctx, x + 3, hy, 2, 2, 'k') // punched along the spine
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
    const hint = (auto && AUTO_HINTS[step]) || HINTS[step] || ''
    drawText(ctx, hint, Math.floor((W - textWidth(hint)) / 2), oy + 6, 'w')
    fill(ctx, 0, oy + 140, W, 160, 'O') // table
    fill(ctx, 0, oy + 140, W, 2, 'l')

    // Binder machine: the slot on top and the lever.
    ctx.save()
    ctx.translate(Math.round(Math.sin(rattle * 60) * 2), 0)
    panel(ctx, machine.x, machine.y + 10, machine.w, machine.h - 10, model?.rattle ? 'd' : 'K')
    if (logo) drawSprite(ctx, logo, machine.x + Math.floor((machine.w - logo[0].length) / 2), machine.y + 28)
    else if (model?.brand) drawText(ctx, model.brand, machine.x + Math.floor((machine.w - textWidth(model.brand, { bold: true })) / 2), machine.y + 28, 'w', { bold: true })
    fill(ctx, machine.x + 1, machine.y + 4, machine.w - 2, 8, 'g')
    fill(ctx, slot.x, slot.y, slot.w, slot.h, 'k')
    fill(ctx, lever.x + 6, lever.y + lev * 30, 4, 30 - lev * 30 + 6, 'g')
    panel(ctx, lever.x, lever.y + lev * 30 - 4, lever.w, 8, 'r')
    if (auto) {
      const sway = shake > 0 && step === 'punch' ? (Math.floor(shake * 20) % 2 ? 1 : -1) : 0
      fill(ctx, blue.x + 6 + sway, blue.y + blev * 30, 4, 30 - blev * 30 + 6, 'g')
      panel(ctx, blue.x + sway, blue.y + blev * 30 - 4, blue.w, 8, 'b')
    }

    ctx.restore()

    // Pages over the machine; what's inside the slot doesn't show.
    ctx.save()
    if (engaged) {
      ctx.beginPath()
      ctx.rect(0, 0, W, lip)
      ctx.clip()
    }
    drawPages(ctx)
    ctx.restore()

    // The spiral (in its spot, in your hand, or on the holes). The automatic one has it inside:
    // it shows on the pages once set, along the spine.
    const sway = shake > 0 ? (Math.floor(shake * 20) % 2 ? 2 : -2) : 0
    if (!auto) drawSpiral(ctx, spiral.x + sway, spiral.y)
    else if (spiralOn && !turned()) drawSpiral(ctx, paper.x - 6, paper.y)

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

  // What to touch now and where it goes (see guide.js).
  function guide() {
    const dragging = drag !== null
    const pages = paperRect()
    if (engaged) pages.h = lip - pages.y // only what sticks out of the slot
    if (step === 'align') return { touch: [pages] }
    if (step === 'covers') {
      const left = [!front && coverHome.front, !back && coverHome.back].filter(Boolean)
      return { touch: left, goal: [pages], dragging, over: dragging && contains(paperRect(), drag.x, drag.y) }
    }
    if (step === 'insert') return { touch: [pages], goal: [slot], dragging, over: engaged, arrow: 'down' }
    if (step === 'bind') return { touch: [{ ...blue, y: blue.y + blev * 30 - 4, h: 8 }], goal: [{ ...blue, y: blue.y + 26, h: 8 }], dragging, over: blev > 0.8, arrow: 'down' }
    if (step === 'punch') return { touch: [{ ...lever, y: lever.y + lev * 30 - 4, h: 8 }], goal: [{ ...lever, y: lever.y + 26, h: 8 }], dragging, over: lev > 0.8, arrow: 'down' }
    if (step === 'remove') return { touch: [pages], goal: [{ ...home, ...SHEET }], dragging, over: !engaged, arrow: 'up' }
    if (step === 'spiral') return { touch: [{ ...spiral, w: 12, h: SHEET.h }], goal: [{ ...spiralTarget(), w: 12, h: SHEET.h }], dragging, over: near(spiral, spiralTarget(), 14, 24) }
    if (step === 'close') return { touch: closeBtn ? [closeBtn] : [] }
    return { busy: true }
  }

  return {
    pointer,
    update,
    draw,
    guide,
    inspect: () => ({ step, auto, blue, paper, home, entry, inSlot, lip, engaged, shake, slot, machine, lever, spiral, spiralHome, spiralTarget: spiralTarget(), covers: coverHome, closeBtn }),
  }
}
