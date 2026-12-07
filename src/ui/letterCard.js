// A letter from tía Lidia (data/story/letters.js): lined paper with a red margin, her face and a
// stamp at the top, her words in blue ink. Drag to scroll a long one; Guardar closes it. Time
// stops while it's open. Brought by the cartero, read again from ☰ → Historia → Capítulos.
import { fill, panel, button, buttonRect, contains, drawText } from './draw.js'
import { wrapText } from '../engine/text.js'
import { drawFace } from '../art/portraits/index.js'
import { sfx } from '../audio/audio.js'

const LINE = 10 // the paper's rules, one per line of text

// A little stamp from the United States: a perforated edge, a flag-like stripe and a cancel mark.
function drawStamp(ctx, x, y) {
  fill(ctx, x, y, 18, 22, 'G')
  for (let i = 0; i < 18; i += 2) (fill(ctx, x + i, y, 1, 1, 'w'), fill(ctx, x + i, y + 21, 1, 1, 'w'))
  for (let i = 0; i < 22; i += 2) (fill(ctx, x, y + i, 1, 1, 'w'), fill(ctx, x + 17, y + i, 1, 1, 'w'))
  fill(ctx, x + 2, y + 2, 14, 18, 'w')
  for (let i = 0; i < 4; i++) fill(ctx, x + 3, y + 4 + i * 4, 12, 2, i % 2 ? 'w' : 'r')
  fill(ctx, x + 3, y + 3, 6, 7, 'B')
  // The cancel mark: wavy lines across the corner.
  for (let i = 0; i < 3; i++) for (let k = 0; k < 14; k++) fill(ctx, x + 8 + k, y + 13 + i * 3 + (Math.floor(k / 2) % 2), 1, 1, 'K')
}

export function createLetterCard(screen) {
  let open = null // { title, paragraphs, onClose, scroll, maxScroll, drag, gift }
  let save = null
  let area = null

  return {
    get visible() {
      return open !== null
    },
    get saveButton() {
      return save
    },
    // paragraphs: the letter's text (letterText); gift: lempiras that came with it (shown on it).
    show({ title, paragraphs, gift = 0 }, onClose = () => {}) {
      open = { title, paragraphs, gift, onClose, scroll: 0, maxScroll: 0, drag: null }
      sfx('tap')
    },
    close() {
      open = null
    },
    pointer(e) {
      if (!open) return
      if (e.type === 'down') {
        if (save && contains(save, e.x, e.y)) {
          sfx('tap')
          const { onClose } = open
          open = null
          return onClose()
        }
        if (area && contains(area, e.x, e.y)) open.drag = { y: e.y, scroll: open.scroll }
      } else if (e.type === 'move' && open.drag) open.scroll = Math.max(0, Math.min(open.maxScroll, open.drag.scroll - (e.y - open.drag.y)))
      else if (e.type === 'up') open.drag = null
    },
    draw(ctx) {
      if (!open) return
      const W = screen.width, H = screen.height
      ctx.fillStyle = 'rgba(20,14,28,0.6)'
      ctx.fillRect(0, 0, W, H)
      const w = W - 12, x = 6
      const textX = x + 16, textW = w - 22
      const lines = open.paragraphs.flatMap((p, i) => [...(i ? [''] : []), ...wrapText(p, textW)])
      const headH = 40
      const h = Math.min(H - 16, headH + lines.length * LINE + 34)
      const y = Math.floor((H - h) / 2)
      panel(ctx, x, y, w, h, 'w', 'k')

      // Her face, the title and the stamp.
      drawFace(ctx, 'donaLidia', x + 6, y + 5)
      drawText(ctx, 'Carta de tía Lidia', x + 44, y + 8, 'B', { bold: true })
      drawText(ctx, open.title, x + 44, y + 20, 'g')
      drawStamp(ctx, x + w - 24, y + 5)
      fill(ctx, x + 4, y + headH - 2, w - 8, 1, 'G')

      // The paper: blue rules, a red margin, the text in blue ink (scrolls).
      area = { x: x + 1, y: y + headH, w: w - 2, h: h - headH - 24 }
      ctx.save()
      ctx.beginPath()
      ctx.rect(area.x, area.y, area.w, area.h)
      ctx.clip()
      const top = area.y + 2 - open.scroll
      for (let ry = top + LINE - 1; ry < area.y + area.h + open.scroll + LINE; ry += LINE) if (ry >= area.y) fill(ctx, area.x + 1, ry, area.w - 2, 1, 'c')
      fill(ctx, x + 12, area.y, 1, area.h, 'P')
      lines.forEach((l, i) => l && drawText(ctx, l, textX, top + i * LINE, 'B'))
      if (open.gift) {
        const gy = top + lines.length * LINE + 4
        panel(ctx, textX, gy, 60, 14, 'x', 'X')
        drawText(ctx, `+L${open.gift}`, textX + 6, gy + 3, 'k', { bold: true })
      }
      ctx.restore()
      open.maxScroll = Math.max(0, lines.length * LINE + (open.gift ? 22 : 4) - area.h)
      if (open.maxScroll) {
        const bh = Math.max(10, Math.round((area.h * area.h) / (area.h + open.maxScroll)))
        fill(ctx, x + w - 4, area.y + Math.round(((area.h - bh) * open.scroll) / open.maxScroll), 2, bh, 'G')
      }

      save = buttonRect('Guardar', x + 6, y + h - 19, w - 12)
      button(ctx, save, 'B')
    },
  }
}
