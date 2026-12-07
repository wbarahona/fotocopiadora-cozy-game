// End of the shift: "Cerrado" with the day's earnings, what went into equipment, the loan's
// installment (what's left of the day, what's still owed) and a button to open the next day.
import { panel, button, buttonRect, contains, drawText, textWidth } from './draw.js'

export function createClosedCard(screen) {
  let shown = null // { day, earned, loan: { paid, fee, done, owed } | null, equipment }
  let btn = null

  return {
    get visible() {
      return shown !== null
    },
    // earned: the day's earnings, not counting machines bought (equipment, shown apart).
    // date: the story's date ("9 de febrero"), or null after the year. gifts: lines for money
    // that came in but isn't earnings ("Remesa de tía Lidia: +L1000").
    show(day, earned, loan = null, equipment = 0, date = null, gifts = []) {
      shown = { day, earned, loan, equipment, date, gifts }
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
      // The loan: the installment taken off the day, what's left, and what's still owed.
      const owed = loan?.done ? ['¡Préstamo pagado!', 'v', true] : [`Falta pagar al banco: L${loan?.owed}`, 'g']
      const lempiras = (n) => (n < 0 ? `-L${-n}` : `L${n}`)
      const gear = [...shown.gifts.map((g) => [g, 'v']), ...(shown.equipment ? [[`En equipo: ${lempiras(-shown.equipment)}`, 'K']] : [])]
      const lines = !loan
        ? gear
        : loan.paid
          ? [...gear, [`Cuota del préstamo: -L${loan.paid}`, 'r'], [`Le queda del día: ${lempiras(shown.earned - shown.equipment - loan.paid)}`, 'k', true], owed]
          : [...gear, ['No alcanzó para la cuota.', 'r'], [`Mora: +L${loan.fee}`, 'r'], owed]
      const w = 160, h = 72 + lines.length * 12
      const x = Math.floor((screen.width - w) / 2), y = Math.floor((screen.height - h) / 2)
      panel(ctx, x, y, w, h, 'w')
      const center = (text, ty, color, bold) => drawText(ctx, text, x + Math.floor((w - textWidth(text, { bold })) / 2), ty, color, { bold })
      center('Cerrado', y + 5, 'B', true)
      center(shown.date ? `Fin del día ${shown.day} · ${shown.date}` : `Fin del día ${shown.day}.`, y + 18, 'k')
      center(`Ganancia del día: ${shown.earned < 0 ? `-L${-shown.earned}` : `L${shown.earned}`}`, y + 30, 'k')
      lines.forEach(([text, color, bold], i) => center(text, y + 42 + i * 12, color, bold))
      const label = 'Abrir mañana'
      btn = buttonRect(label, 0, y + h - 20)
      btn.x = x + Math.floor((w - btn.w) / 2)
      button(ctx, btn, 'v')
    },
  }
}
