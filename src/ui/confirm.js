// A small "Sí / No" question over everything (e.g. calling the técnico).
import { panel, button, buttonRect, contains, drawText } from './draw.js'

export function createConfirm(screen) {
  let ask = null // { title, question, onYes, onNo, cancel }
  let hits = []
  return {
    get visible() {
      return ask !== null
    },
    get hits() {
      return hits
    },
    // onNo: optional; cancel: also show a "Cancelar" button that just closes it.
    show(title, question, onYes, { onNo, cancel = false } = {}) {
      ask = { title, question, onYes, onNo, cancel }
    },
    // Taps while it's open answer it (or are ignored).
    tap(px, py) {
      const h = hits.find((h) => contains(h.rect, px, py))
      if (!h) return
      const { onYes, onNo } = ask
      ask = null
      if (h.answer === 'yes') onYes()
      if (h.answer === 'no') onNo?.()
    },
    draw(ctx) {
      if (!ask) return
      const w = ask.cancel ? 186 : 176, h = 52, x = Math.floor((screen.width - w) / 2), y = Math.floor((screen.height - h) / 2)
      panel(ctx, x, y, w, h, 'w')
      drawText(ctx, ask.title, x + 6, y + 5, 'B', { bold: true })
      drawText(ctx, ask.question, x + 6, y + 16, 'k')
      if (ask.cancel) {
        // Three equal buttons with a gap: Sí, Cancelar, No.
        const gap = 3
        const bw = Math.floor((w - 8 - gap * 2) / 3)
        const at = (i) => x + 4 + i * (bw + gap)
        const yes = { ...buttonRect('Sí', 0, y + h - 19), x: at(0), w: bw }
        const cancel = { ...buttonRect('Cancelar', 0, y + h - 19), x: at(1), w: bw }
        const no = { ...buttonRect('No', 0, y + h - 19), x: at(2), w: bw }
        button(ctx, yes, 'v')
        button(ctx, cancel, 'g')
        button(ctx, no, 'r')
        hits = [{ rect: yes, answer: 'yes', yes: true }, { rect: cancel, answer: 'cancel' }, { rect: no, answer: 'no', yes: false }]
      } else {
        const yes = buttonRect('Sí', x + 6, y + h - 19, 60)
        const no = buttonRect('No', 0, y + h - 19, 60)
        no.x = x + w - no.w - 6
        button(ctx, yes, 'v')
        button(ctx, no, 'r')
        hits = [{ rect: yes, answer: 'yes', yes: true }, { rect: no, answer: 'no', yes: false }]
      }
    },
  }
}
