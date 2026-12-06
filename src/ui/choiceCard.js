// A decision in the story (data/story/chapters.js): slides up like the help card with the
// regular's portrait (large, over the street), their name, what they said, and one button per
// choice (in place of Aceptar / Rechazar).
import { panel, button, buttonRect, contains, drawText } from './draw.js'
import { wrapText } from '../engine/text.js'
import { sfx } from '../audio/audio.js'
import { drawPortrait, PORTRAIT_SIZE } from '../art/portraits/index.js'

const MARGIN = 2
const PAD = 4
const LINE = 10
const SLIDE_TIME = 0.25
const COLORS = ['v', 'B', 'r', 'K']

export function createChoiceCard(screen) {
  let open = null // { name, text, choices, portrait }
  let slide = 0
  let closing = false
  let hits = []

  return {
    get visible() {
      return open !== null
    },
    get hits() {
      return hits
    },
    show(name, text, choices, portrait = null) {
      open = { name, text, choices, portrait }
      slide = 0
      closing = false
      hits = []
    },
    close() {
      closing = true
    },
    update(dt) {
      if (!open) return
      slide = Math.min(1, Math.max(0, slide + (closing ? -dt : dt) / SLIDE_TIME))
      if (closing && slide === 0) open = null
    },
    // Returns the choice id tapped, 'consumed' for other taps (it's modal), or null when closed.
    tap(px, py) {
      if (!open || closing) return null
      const hit = hits.find((h) => contains(h.rect, px, py))
      if (!hit) return 'consumed'
      sfx('tap')
      return hit.id
    },
    draw(ctx, anchorTop) {
      if (!open) return
      hits = []
      const w = screen.width - MARGIN * 2
      const lines = wrapText(`“${open.text}”`, w - PAD * 2)
      const pic = open.portrait ? PORTRAIT_SIZE + 6 : 0
      const h = PAD + pic + LINE + lines.length * LINE + 6 + open.choices.length * 17 + PAD
      const shown = Math.max(1, Math.min(anchorTop, screen.height - h - MARGIN))
      const eased = 1 - (1 - slide) ** 3
      const top = Math.round(screen.height + (shown - screen.height) * eased)
      panel(ctx, MARGIN, top, w, h, 'w')
      let y = top + PAD - 1
      if (open.portrait) {
        drawPortrait(ctx, open.portrait, Math.floor((screen.width - PORTRAIT_SIZE) / 2), y + 2)
        y += pic
      }
      drawText(ctx, open.name, MARGIN + PAD, y, 'B', { bold: true })
      y += LINE
      for (const l of lines) {
        drawText(ctx, l, MARGIN + PAD, y, 'k')
        y += LINE
      }
      y += 6
      open.choices.forEach((c, i) => {
        const r = buttonRect(c.label, MARGIN + PAD, y, w - PAD * 2)
        button(ctx, r, COLORS[i] ?? 'K')
        hits.push({ rect: r, id: c.id })
        y += 17
      })
    },
  }
}
