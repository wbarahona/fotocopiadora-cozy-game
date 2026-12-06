// El Heráldico (a parody newspaper): the front page that opens each trimester, announcing its
// event (data/story/events.js PAPERS). Time stops while it's open; ☰ → Historia keeps them.
import { panel, fill, button, buttonRect, contains, drawText, textWidth } from './draw.js'
import { wrapText, textSprite } from '../engine/text.js'
import { drawSprite, drawSpriteScaled } from '../engine/sprite.js'
import { PAPER_ART } from '../art/newspaper.js'
import { dateOf } from '../data/story/calendar.js'
import { sfx } from '../audio/audio.js'

const MASTHEAD = textSprite('El Heráldico', 'k', { bold: true, trim: true })

export function createNewspaperCard(screen) {
  let open = null // { paper, onClose }
  let close = null
  let t = 0

  return {
    get visible() {
      return open !== null
    },
    get closeButton() {
      return close
    },
    show(paper, onClose = () => {}) {
      open = { paper, onClose }
      t = 0
      sfx('tap')
    },
    update(dt) {
      t += dt
    },
    pointer(e) {
      if (!open || e.type !== 'down' || !close || !contains(close, e.x, e.y)) return
      sfx('tap')
      const { onClose } = open
      open = null
      onClose()
    },
    draw(ctx) {
      if (!open) return
      const { paper } = open
      ctx.fillStyle = 'rgba(20,14,28,0.6)'
      ctx.fillRect(0, 0, screen.width, screen.height)
      const w = screen.width - 16, x = 8
      const head = wrapText(paper.headline, w - 12, { bold: true })
      const body = wrapText(paper.body, w - 12)
      const h = 28 + 12 + head.length * 10 + 6 + 42 + 6 + body.length * 10 + 26
      // It drops in a little, slightly turned the first moment.
      const y = Math.max(4, Math.floor((screen.height - h) / 2)) - Math.round(Math.max(0, 0.25 - t) * 40)
      panel(ctx, x, y, w, h, 'G', 'k') // newsprint grey
      fill(ctx, x + 1, y + 1, w - 2, 2, 'w')
      // Masthead, twice the font's size, and the date line between rules.
      drawSpriteScaled(ctx, MASTHEAD, x + Math.floor((w - MASTHEAD[0].length * 2) / 2), y + 5, 2)
      fill(ctx, x + 4, y + 26, w - 8, 1, 'k')
      const d = dateOf(paper.day)
      const line = `${d.weekday[0].toUpperCase()}${d.weekday.slice(1)} ${d.day} de ${d.month} de ${d.year}`
      drawText(ctx, 'L5', x + w - 6 - textWidth('L5'), y + 3, 'K') // its price, in the corner
      drawText(ctx, line, x + Math.floor((w - textWidth(line)) / 2), y + 27, 'K')
      fill(ctx, x + 4, y + 37, w - 8, 1, 'k')
      let ty = y + 40
      for (const l of head) {
        drawText(ctx, l, x + 6, ty, 'k', { bold: true })
        ty += 10
      }
      ty += 4
      const art = PAPER_ART[paper.art]
      if (art) {
        fill(ctx, x + Math.floor((w - 74) / 2), ty - 1, 74, 42, 'k')
        fill(ctx, x + Math.floor((w - 72) / 2), ty, 72, 40, 'w')
        drawSprite(ctx, art, x + Math.floor((w - 72) / 2), ty)
      }
      ty += 46
      for (const l of body) {
        drawText(ctx, l, x + 6, ty, 'K')
        ty += 10
      }
      close = buttonRect('Cerrar', x + 6, y + h - 20, w - 12)
      button(ctx, close, 'K')
    },
  }
}
