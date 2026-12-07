// The Prólogo: the user's six slides with their lines typed out below (data/story/prologue.js).
// Tap: finish the typing, then the next slide; Saltar skips it all. Plays after Nueva partida (its
// own scene in main.js) and again from ☰ → Historia → Capítulos.
import { fill, panel, button, buttonRectRight, contains, drawText, textWidth } from './draw.js'
import { wrapText } from '../engine/text.js'
import { drawSprite } from '../engine/sprite.js'
import { PROLOGUE } from '../data/story/prologue.js'
import { toClerk } from '../entities/clerk.js'
import { sfx } from '../audio/audio.js'
import * as S1 from '../art/prologue/slide-1.js'
import * as S2 from '../art/prologue/slide-2.js'
import * as S3 from '../art/prologue/slide-3.js'
import * as S4 from '../art/prologue/slide-4.js'
import * as S5 from '../art/prologue/slide-5.js'
import * as S6 from '../art/prologue/slide-6.js'

export const SLIDE_W = 176
export const SLIDE_H = 132
const ART = { 1: [S1.slide1, S1.SLIDE1_PALETTE], 2: [S2.slide2, S2.SLIDE2_PALETTE], 3: [S3.slide3, S3.SLIDE3_PALETTE], 4: [S4.slide4, S4.SLIDE4_PALETTE], 5: [S5.slide5, S5.SLIDE5_PALETTE], 6: [S6.slide6, S6.SLIDE6_PALETTE] }
const CPS = 40 // letters typed per second
const FADE = 0.35 // seconds for a slide to come in

export function createPrologueCard(screen) {
  let open = null // { i, t, shopName, onClose, lines }
  let skip = null

  // The slide's lines for this clerk and shop, wrapped to the text box.
  function linesOf(i, shopName, w) {
    return PROLOGUE[i].lines.map((l) => (typeof l === 'function' ? l(shopName) : toClerk(l))).flatMap((l, n) => [...(n ? [''] : []), ...wrapText(l, w)])
  }
  const letters = (lines) => lines.reduce((s, l) => s + l.length, 0)
  const typed = () => Math.floor(Math.max(0, open.t - FADE) * CPS)

  function finish() {
    const { onClose } = open
    open = null
    onClose()
  }
  function next() {
    if (open.i + 1 >= PROLOGUE.length) return finish()
    open.i++
    open.t = 0
    open.lines = null
  }

  return {
    get visible() {
      return open !== null
    },
    get slide() {
      return open?.i ?? -1
    },
    show(shopName, onClose = () => {}) {
      open = { i: 0, t: 0, shopName, onClose, lines: null, most: null }
    },
    update(dt) {
      if (open) open.t += dt
    },
    pointer(e) {
      if (!open || e.type !== 'down') return
      sfx('tap')
      if (skip && contains(skip, e.x, e.y)) return finish()
      if (!open.lines) return
      // Still typing: show it all. Otherwise: the next slide.
      if (typed() < letters(open.lines)) open.t = FADE + letters(open.lines) / CPS + 0.01
      else next()
    },
    draw(ctx) {
      if (!open) return
      const W = screen.width, H = screen.height
      fill(ctx, 0, 0, W, H, '#140e1c')
      const textW = SLIDE_W - 12
      open.lines ??= linesOf(open.i, open.shopName, textW)
      // The box fits the longest slide, so the picture stays put from one slide to the next.
      open.most ??= Math.max(...PROLOGUE.map((_, n) => linesOf(n, open.shopName, textW).length))
      const boxH = 12 + open.most * 10
      const total = SLIDE_H + 2 + 6 + boxH
      const x = Math.floor((W - SLIDE_W) / 2)
      const y = Math.max(22, Math.floor((H - total) / 2))

      // The picture, framed, fading in from the dark.
      fill(ctx, x - 1, y - 1, SLIDE_W + 2, SLIDE_H + 2, 'w')
      ctx.globalAlpha = Math.min(1, open.t / FADE)
      const [grid, palette] = ART[PROLOGUE[open.i].art]
      drawSprite(ctx, grid, x, y, palette)
      ctx.globalAlpha = 1

      // The lines, typed out.
      const by = y + SLIDE_H + 7
      panel(ctx, x - 1, by, SLIDE_W + 2, boxH, 'w', 'k')
      let left = typed()
      open.lines.forEach((l, n) => {
        if (left <= 0 || !l) return (left -= l.length)
        const shown = l.slice(0, Math.min(l.length, left))
        left -= l.length
        const tx = x + 5, ty = by + 5 + n * 10
        if (shown.length === l.length) return drawText(ctx, l, tx, ty, 'k')
        ctx.save()
        ctx.beginPath()
        ctx.rect(tx, ty, textWidth(shown), 10)
        ctx.clip()
        drawText(ctx, l, tx, ty, 'k')
        ctx.restore()
      })
      // Done typing: a blinking arrow says "tap".
      if (typed() >= letters(open.lines) && Math.floor(open.t * 2) % 2 === 0) {
        const ax = x + SLIDE_W - 9, ay = by + boxH - 8
        fill(ctx, ax, ay, 5, 1, 'k')
        fill(ctx, ax + 1, ay + 1, 3, 1, 'k')
        fill(ctx, ax + 2, ay + 2, 1, 1, 'k')
      }

      // Which slide this is, and Saltar.
      PROLOGUE.forEach((_, n) => fill(ctx, Math.floor(W / 2) - PROLOGUE.length * 3 + n * 6 + 1, by + boxH + 6, 3, 3, n === open.i ? 'w' : 'K'))
      skip = buttonRectRight('Saltar', W - 4, 4)
      button(ctx, skip, 'K')
    },
  }
}
