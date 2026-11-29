// A small "Sí / No" question over everything (e.g. calling the técnico).
import { panel, button, buttonRect, contains, drawText } from './draw.js'

export function createConfirm(screen) {
  let ask = null // { title, question, onYes }
  let hits = []
  return {
    get visible() {
      return ask !== null
    },
    get hits() {
      return hits
    },
    show(title, question, onYes) {
      ask = { title, question, onYes }
    },
    // Taps while it's open answer it (or are ignored).
    tap(px, py) {
      const h = hits.find((h) => contains(h.rect, px, py))
      if (!h) return
      const { onYes } = ask
      ask = null
      if (h.yes) onYes()
    },
    draw(ctx) {
      if (!ask) return
      const w = 176, h = 52, x = Math.floor((screen.width - w) / 2), y = Math.floor((screen.height - h) / 2)
      panel(ctx, x, y, w, h, 'w')
      drawText(ctx, ask.title, x + 6, y + 5, 'B', { bold: true })
      drawText(ctx, ask.question, x + 6, y + 16, 'k')
      const yes = buttonRect('Sí', x + 6, y + h - 19, 60)
      const no = buttonRect('No', 0, y + h - 19, 60)
      no.x = x + w - no.w - 6
      button(ctx, yes, 'v')
      button(ctx, no, 'r')
      hits = [{ rect: yes, yes: true }, { rect: no, yes: false }]
    },
  }
}
