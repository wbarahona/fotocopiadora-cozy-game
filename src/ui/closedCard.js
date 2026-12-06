// End of the shift: "Cerrado" with the day's earnings (and the loan's installment, if any) and a
// button to open the next day.
import { panel, button, buttonRect, contains, drawText, textWidth } from './draw.js'

export function createClosedCard(screen) {
  let shown = null // { day, earned, loan: { paid, fee, done } | null }
  let btn = null

  return {
    get visible() {
      return shown !== null
    },
    show(day, earned, loan = null) {
      shown = { day, earned, loan }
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
      const loan = shown.loan
      const lines = !loan ? [] : loan.paid ? [[`Cuota del préstamo: -L${loan.paid}`, 'r'], ...(loan.done ? [['¡Préstamo pagado!', 'v']] : [])] : [['No alcanzó para la cuota.', 'r'], [`Mora: L${loan.fee}`, 'r']]
      const w = 160, h = 72 + lines.length * 12
      const x = Math.floor((screen.width - w) / 2), y = Math.floor((screen.height - h) / 2)
      panel(ctx, x, y, w, h, 'w')
      const center = (text, ty, color, bold) => drawText(ctx, text, x + Math.floor((w - textWidth(text, { bold })) / 2), ty, color, { bold })
      center('Cerrado', y + 5, 'B', true)
      center(`Fin del día ${shown.day}.`, y + 18, 'k')
      center(`Ganancia del día: L${shown.earned}`, y + 30, 'k')
      lines.forEach(([text, color], i) => center(text, y + 42 + i * 12, color, i === 0))
      const label = 'Abrir mañana'
      btn = buttonRect(label, 0, y + h - 20)
      btn.x = x + Math.floor((w - btn.w) / 2)
      button(ctx, btn, 'v')
    },
  }
}
