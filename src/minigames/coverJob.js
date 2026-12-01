// Hard cover binding (empastado): square the pages, run the hot glue along the spine, put on
// the cover in the color the customer asked for, stamp the gold band, then into the press
// (the machine finishes it alone).
import { sfx } from '../audio/audio.js'
import { fill, panel, button, buttonRect, contains, drawText, textWidth } from '../ui/draw.js'

const HEIGHT = 300
const SQUARE_TAPS = 3
export const COVER_COLORS = { azul: 'B', negra: 'K', vino: 'R' }
const HINTS = {
  square: 'Toque las hojas para emparejarlas.',
  glue: 'Pase la cola por el lomo.',
  cover: 'Arrastre la pasta {color}.',
  foil: 'Toque el sello dorado.',
  press: 'Ponga el libro en la prensa.',
  done: '¡A la prensa!',
}

// color: 'azul' | 'negra' | 'vino' (what the customer asked for).
export function createCoverGame(screen, { pages, color, onDone }) {
  const W = screen.width
  const oy = Math.max(0, Math.floor((screen.height - HEIGHT) / 2))
  const book = { x: Math.floor(W / 2) - 30, y: oy + 40, w: 60, h: 78 }
  const spine = { x: book.x - 6, y: book.y, w: 6, h: book.h }
  const glue = { x: 14, y: oy + 52, w: 14, h: 20 } // the glue pot, the brush starts here
  const covers = Object.keys(COVER_COLORS).map((c, i) => ({ color: c, x: 22 + i * 52, y: oy + 196, w: 44, h: 56 }))
  const stamp = { x: W - 44, y: oy + 52, w: 30, h: 30 }

  let step = 'square'
  let taps = 0
  let glued = new Set() // spine rows covered with glue
  let drag = null // { what: 'brush' | 'cover', cover?, x, y, ox, oy }
  let cover = null // color applied
  let foiled = false
  let shake = null // { color, t }
  let t = 0
  let time = 0
  let pressBtn = null
  const gluePot = { x: glue.x - 2, y: glue.y - 6, w: glue.w + 4, h: glue.h + 14 } // pot and brush, as drawn

  const glueDone = () => glued.size >= book.h * 0.9

  function pointer(e) {
    if (e.type === 'down') {
      if (step === 'square' && contains(book, e.x, e.y)) {
        taps++
        sfx('tap')
        if (taps >= SQUARE_TAPS) step = 'glue'
      } else if (step === 'glue' && contains(gluePot, e.x, e.y)) drag = { what: 'brush', x: e.x, y: e.y }
      else if (step === 'cover') {
        const c = covers.find((c) => contains(c, e.x, e.y))
        if (c) drag = { what: 'cover', cover: c, x: e.x, y: e.y, ox: e.x - c.x, oy: e.y - c.y }
      } else if (step === 'foil' && contains(stamp, e.x, e.y)) {
        foiled = true
        step = 'press'
        sfx('sparkle')
      } else if (step === 'press' && pressBtn && contains(pressBtn, e.x, e.y)) {
        step = 'done'
        t = 0
        sfx('punch')
      }
    } else if (e.type === 'move' && drag) {
      drag.x = e.x
      drag.y = e.y
      // The brush paints the spine rows it passes over.
      if (drag.what === 'brush' && Math.abs(e.x - (spine.x + 3)) < 10)
        for (let yy = Math.round(e.y) - 6; yy <= Math.round(e.y) + 6; yy++) if (yy >= spine.y && yy < spine.y + spine.h) glued.add(yy)
    } else if (e.type === 'up' && drag) {
      if (drag.what === 'brush' && glueDone()) step = 'cover'
      if (drag.what === 'cover') {
        const over = contains({ x: book.x - 10, y: book.y - 10, w: book.w + 20, h: book.h + 20 }, e.x, e.y)
        if (over && drag.cover.color === color) {
          cover = color
          step = 'foil'
          sfx('tap')
        } else if (over) {
          shake = { color: drag.cover.color, t: 0.4 }
          sfx('nope')
        }
      }
      drag = null
    }
  }

  function update(dt) {
    time += dt
    if (shake && (shake.t -= dt) <= 0) shake = null
    if (step === 'done' && (t += dt) > 0.5) {
      step = 'finished'
      onDone()
    }
  }

  function drawCover(ctx, c, x, y, w, h) {
    panel(ctx, x, y, w, h, COVER_COLORS[c])
    fill(ctx, x + 2, y + 2, 2, h - 4, 'k') // spine edge
  }

  function draw(ctx) {
    fill(ctx, 0, 0, W, screen.height, 'k')
    const hint = (HINTS[step] ?? '').replace('{color}', color)
    drawText(ctx, hint, Math.floor((W - textWidth(hint)) / 2), oy + 6, 'w')
    fill(ctx, 6, oy + 24, W - 12, 170, 'K') // work table

    // The book: loose sheets until squared, then a neat block; the glued spine; the cover.
    if (cover) {
      drawCover(ctx, cover, spine.x, book.y - 2, book.w + 10, book.h + 4)
      if (foiled) {
        const shine = Math.floor(time * 3) % 2
        fill(ctx, book.x + 8, book.y + 14, book.w - 16, 8, shine ? 'y' : 'Y')
        fill(ctx, book.x + 14, book.y + 30, book.w - 28, 3, 'Y')
      }
    } else {
      const loose = Math.max(0, SQUARE_TAPS - taps)
      for (let i = 3; i >= 0; i--) {
        const off = loose ? ((i * 7) % 5) - 2 : 0
        panel(ctx, book.x + off * loose, book.y + i, book.w, book.h, 'w')
      }
      for (let i = 0; i < 8; i++) fill(ctx, book.x + 8, book.y + 12 + i * 8, book.w - 16, 1, 'G')
      drawText(ctx, `${pages} pág.`, book.x + 4, book.y + book.h + 4, 'w')
      // spine: dark until glued
      fill(ctx, spine.x, spine.y, spine.w, spine.h, 'G')
      ctx.fillStyle = '#f3d38a'
      for (const yy of glued) ctx.fillRect(spine.x, yy, spine.w, 1)
    }

    // Glue pot with its brush (or the brush in your hand).
    panel(ctx, glue.x - 2, glue.y + 8, glue.w + 4, glue.h, 'O')
    fill(ctx, glue.x, glue.y + 10, glue.w, 3, 'u')
    const bx = drag?.what === 'brush' ? drag.x - 2 : glue.x + 5
    const by = drag?.what === 'brush' ? drag.y - 16 : glue.y - 6
    fill(ctx, bx, by, 3, 14, 'l')
    fill(ctx, bx - 1, by + 14, 5, 4, 'u')

    // Gold stamp.
    panel(ctx, stamp.x, stamp.y, stamp.w, stamp.h, 'Y')
    fill(ctx, stamp.x + 6, stamp.y + 12, stamp.w - 12, 6, 'y')
    drawText(ctx, 'Oro', stamp.x + Math.floor((stamp.w - textWidth('Oro')) / 2), stamp.y + stamp.h + 2, 'w')

    // Covers to pick from (the asked color is in the hint).
    for (const c of covers) {
      if (cover === c.color || drag?.cover === c) continue
      const dx = shake?.color === c.color ? Math.round(Math.sin(shake.t * 60) * 2) : 0
      drawCover(ctx, c.color, c.x + dx, c.y, c.w, c.h)
      drawText(ctx, c.color, c.x + Math.floor((c.w - textWidth(c.color)) / 2), c.y + c.h + 2, 'w')
    }
    if (drag?.what === 'cover') drawCover(ctx, drag.cover.color, drag.x - drag.ox, drag.y - drag.oy, drag.cover.w, drag.cover.h)

    pressBtn = null
    if (step === 'press') {
      pressBtn = buttonRect('Prensar', 0, oy + 270, 80)
      pressBtn.x = Math.floor((W - pressBtn.w) / 2)
      button(ctx, pressBtn, 'v')
    }
  }

  // What to touch now and where it goes (see guide.js). Never which color: that's the hint's job.
  function guide() {
    const dragging = drag !== null
    if (step === 'square') return { touch: [book] }
    if (step === 'glue') return { touch: [gluePot], goal: [spine], dragging, over: dragging && Math.abs(drag.x - (spine.x + 3)) < 10 }
    if (step === 'cover') return { touch: covers, goal: [{ x: spine.x, y: book.y - 2, w: book.w + 10, h: book.h + 4 }], dragging, over: dragging && contains({ x: book.x - 10, y: book.y - 10, w: book.w + 20, h: book.h + 20 }, drag.x, drag.y) }
    if (step === 'foil') return { touch: [stamp] }
    if (step === 'press') return { touch: pressBtn ? [pressBtn] : [] }
    return { busy: true }
  }

  return { pointer, update, draw, guide, inspect: () => ({ step, book, spine, glue, covers, stamp, pressBtn, color }) }
}
