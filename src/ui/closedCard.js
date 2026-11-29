// End of the shift: "Cerrado" with the day's earnings and a button to open the next day.
import { panel, button, buttonRect, contains, drawText, textWidth } from './draw.js'

export function createClosedCard(screen) {
  let shown = null // { day, earned }
  let btn = null

  return {
    get visible() {
      return shown !== null
    },
    show(day, earned) {
      shown = { day, earned }
    },
    hide() {
      shown = null
    },
    // Returns 'next' when the button is tapped; any tap is consumed while shown.
    tap(px, py) {
      if (!shown) return null
      return btn && contains(btn, px, py) ? 'next' : 'consumed'
    },
    draw(ctx) {
      if (!shown) return
      const w = 150, h = 72
      const x = Math.floor((screen.width - w) / 2), y = Math.floor((screen.height - h) / 2)
      panel(ctx, x, y, w, h, 'w')
      const center = (text, ty, color, bold) => drawText(ctx, text, x + Math.floor((w - textWidth(text, { bold })) / 2), ty, color, { bold })
      center('Cerrado', y + 5, 'B', true)
      center(`Fin del día ${shown.day}.`, y + 18, 'k')
      center(`Ganancia del día: L${shown.earned}`, y + 30, 'k')
      const label = 'Abrir mañana'
      btn = buttonRect(label, 0, y + h - 20)
      btn.x = x + Math.floor((w - btn.w) / 2)
      button(ctx, btn, 'v')
    },
  }
}
