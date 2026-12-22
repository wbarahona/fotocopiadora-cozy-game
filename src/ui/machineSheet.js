// "Ficha": a machine's (or decoration's) fact sheet, opened from Surtir → Mejoras and the Bodega.
// Slides up from the bottom over 75% of the screen; the text scrolls by dragging when it doesn't
// fit. X, or a tap above it, closes it. Facts come from data/machineFacts.js.
import { panel, fill, button, buttonRect, contains, drawText, textWidth } from './draw.js'
import { wrapText } from '../engine/text.js'
import { drawSprite } from '../engine/sprite.js'
import { MACHINES } from '../data/machines.js'
import { factsOf } from '../data/machineFacts.js'
import { machineSprite } from '../art/machines.js'

const LINE = 10
const SLIDE_SPEED = 900 // pixels per second
const DRAG_START = 3 // pixels before a press scrolls

export function createMachineSheet(screen) {
  let sheet = null // { type, price, lines: [{ label?, text, color, bold? }] }
  let closing = false
  let shown = 0 // how much of it is up (pixels)
  let scroll = 0
  let press = null // { y, scroll, moved }
  let closeRect = null
  let labelW = 0

  const H = () => Math.round(screen.height * 0.75)
  const top = () => screen.height - Math.round(shown)
  // Room for the facts; a line less when they scroll (for the "Arrastre" hint).
  const body = () => {
    const h = H() - 48
    return { x: 6, y: top() + 42, w: screen.width - 12, h: contentH() > h ? h - LINE - 2 : h }
  }

  // Every line of text, wrapped to fit: the about paragraph, then label + value rows.
  function layout(type) {
    const { about, rows } = factsOf(type)
    const lines = []
    const W = screen.width - 16
    labelW = Math.max(0, ...rows.map(([label]) => textWidth(label))) + 6 // the labels' column
    if (about) {
      for (const l of wrapText(about, W)) lines.push({ text: l, color: 'k' })
      if (rows.length) lines.push({ gap: LINE })
    }
    for (const [label, value] of rows) {
      wrapText(value, W - labelW).forEach((l, k) => lines.push({ label: k ? null : label, text: l, color: 'k' }))
      lines.push({ gap: 3 })
    }
    return lines
  }
  const contentH = () => sheet.lines.reduce((h, l) => h + (l.gap ?? LINE), 0)
  const maxScroll = () => Math.max(0, contentH() - body().h)

  return {
    get visible() {
      return sheet !== null
    },
    // price: shown under the name (the store's price), or null.
    open(type, { price = null } = {}) {
      sheet = { type, price, lines: layout(type) }
      closing = false
      shown = 0
      scroll = 0
      press = null
    },
    close() {
      closing = true
    },
    update(dt) {
      if (!sheet) return
      const target = closing ? 0 : H()
      shown += Math.sign(target - shown) * Math.min(Math.abs(target - shown), SLIDE_SPEED * dt)
      if (closing && shown <= 0) sheet = null
    },
    // Every event is consumed while it's open.
    pointer(e) {
      if (!sheet || closing) return
      if (e.type === 'down') {
        if (e.y < top()) return void (closing = true) // a tap above it
        press = { y: e.y, scroll, moved: false }
      } else if (e.type === 'move' && press) {
        if (Math.abs(e.y - press.y) > DRAG_START) press.moved = true
        if (press.moved) scroll = Math.min(maxScroll(), Math.max(0, press.scroll - (e.y - press.y)))
      } else if (e.type === 'up' && press) {
        if (!press.moved && closeRect && contains(closeRect, e.x, e.y)) closing = true
        press = null
      }
    },
    draw(ctx) {
      if (!sheet) return
      const W = screen.width
      const y0 = top()
      const m = MACHINES[sheet.type]
      // The rest of the screen dimmed behind it.
      ctx.globalAlpha = 0.4 * Math.min(1, shown / H())
      fill(ctx, 0, 0, W, screen.height, 'k')
      ctx.globalAlpha = 1
      panel(ctx, 2, y0, W - 4, H() + 4, 'w')

      // Picture, name, price; X.
      const sprite = machineSprite(sheet.type)
      const pw = sprite[0].length
      fill(ctx, 6, y0 + 4, Math.max(32, pw + 4), 34, 'e')
      drawSprite(ctx, sprite, 6 + Math.floor((Math.max(32, pw + 4) - pw) / 2), y0 + 36 - sprite.length)
      const tx = 6 + Math.max(32, pw + 4) + 5
      closeRect = buttonRect('X', 0, y0 + 4)
      closeRect.x = W - closeRect.w - 6
      button(ctx, closeRect, 'r')
      const nameW = closeRect.x - tx - 4
      wrapText(m.name, nameW, { bold: true }).slice(0, 2).forEach((l, k) => drawText(ctx, l, tx, y0 + 6 + k * LINE, 'B', { bold: true }))
      if (sheet.price !== null) drawText(ctx, `L${sheet.price}`, tx, y0 + 28, 'v', { bold: true })
      fill(ctx, 4, y0 + 40, W - 8, 1, 'G')

      // The facts, clipped to the body and scrolled.
      const b = body()
      ctx.save()
      ctx.beginPath()
      ctx.rect(b.x - 2, b.y, b.w + 4, b.h)
      ctx.clip()
      let y = b.y - Math.round(scroll)
      for (const l of sheet.lines) {
        if (l.gap) {
          y += l.gap
          continue
        }
        if (y > b.y - LINE && y < b.y + b.h) {
          if (l.label) drawText(ctx, l.label, b.x, y, 'g')
          drawText(ctx, l.text, l.label === undefined ? b.x : b.x + labelW, y, l.color)
        }
        y += LINE
      }
      ctx.restore()

      // A scroll bar when it doesn't all fit.
      const max = maxScroll()
      if (max > 0) {
        const track = b.h - 4
        const knob = Math.max(10, Math.round((track * b.h) / contentH()))
        const ky = b.y + 2 + Math.round(((track - knob) * scroll) / max)
        fill(ctx, W - 6, b.y + 2, 2, track, 'e')
        fill(ctx, W - 6, ky, 2, knob, 'g')
        if (scroll < max) drawText(ctx, 'Arrastre para ver más', Math.floor((W - textWidth('Arrastre para ver más')) / 2), b.y + b.h + 2, 'g')
      }
    },
  }
}
