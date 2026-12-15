// Top bar: clock and day on the left, shop money on the right ("+L" gains float up).
import { drawText, textWidth, fill } from './draw.js'
import { wrapText } from '../engine/text.js'
import { formatTime } from '../world/clock.js'
import { drawSprite } from '../engine/sprite.js'
import { BOX_ICON, WRENCH_ICON } from '../art/items.js'
import { BANK_ICON, BANK_ICON_LATE } from '../art/bank.js'

const FLOAT_TIME = 1.2
export const BAR_H = 14

export function createHud(screen, shop, clock) {
  const gains = [] // { text, t, color }
  let time = 0
  let toast = null // { text, t }

  return {
    gain(amount) {
      gains.push({ text: `+L${amount}`, t: FLOAT_TIME, color: 'v' })
    },
    // A short message under the top bar (e.g. "Partida guardada").
    toast(text) {
      toast = { text, t: 1.8 }
    },
    spend(amount) {
      gains.push({ text: `-L${amount}`, t: FLOAT_TIME, color: 'r' })
    },
    update(dt) {
      time += dt
      if (toast && (toast.t -= dt) <= 0) toast = null
      for (const g of gains) g.t -= dt
      while (gains.length && gains[0].t <= 0) gains.shift()
    },
    draw(ctx) {
      const W = screen.width
      fill(ctx, 0, 0, W, BAR_H, 'K')
      fill(ctx, 0, BAR_H, W, 1, 'k')

      const time = formatTime(clock.hours)
      drawText(ctx, time, 5, 1, 'w', { bold: true })
      const dayText = `Día ${clock.day}`
      const dayX = 5 + textWidth(time, { bold: true }) + 6
      drawText(ctx, dayText, dayX, 1, 'G')

      // Delivery: box icon with the minutes left, then "Llegó" once the boxes are by the door.
      let ix = dayX + textWidth(dayText) + 6
      const d = shop.delivery
      if (d) {
        const here = d.state !== 'onTheWay'
        drawSprite(ctx, BOX_ICON, ix, 3) // always shown, so it's clear the text is about the order
        const label = here ? 'Llegó' : `${Math.max(1, Math.ceil(d.hoursLeft * 60))} min`
        drawText(ctx, label, ix + 10, 1, here ? 'y' : 'w')
        ix += 10 + textWidth(label) + 5
      }
      // Técnico: wrench with the minutes left, "Aquí" once he's in the shop.
      const r = shop.repair
      if (r) {
        drawSprite(ctx, WRENCH_ICON, ix, 4)
        drawText(ctx, r.state === 'onTheWay' ? `${Math.max(1, Math.ceil(r.hoursLeft * 60))}m` : 'Aquí', ix + 9, 1, 'w')
      }

      if (toast) {
        // One line, or more (centered) when it's wider than the screen.
        const lines = wrapText(toast.text, W - 20, { bold: true })
        const tw = Math.max(...lines.map((l) => textWidth(l, { bold: true })))
        const tx = Math.floor((W - tw) / 2) - 6
        fill(ctx, tx, BAR_H + 20, tw + 12, 3 + lines.length * 10, 'k')
        lines.forEach((l, i) => drawText(ctx, l, Math.floor((W - textWidth(l, { bold: true })) / 2), BAR_H + 21 + i * 10, 'y', { bold: true }))
      }

      const money = `L ${shop.money}`
      const mx = W - textWidth(money, { bold: true }) - 5
      drawText(ctx, money, mx, 1, 'y', { bold: true })
      // Owing Banco Atlas: a little bank by the money (red when behind on the payments).
      if (shop.loan) drawSprite(ctx, shop.loan.late ? BANK_ICON_LATE : BANK_ICON, mx - 13, 3)
      for (const g of gains) {
        const rise = Math.round((1 - g.t / FLOAT_TIME) * 6)
        drawText(ctx, g.text, mx - textWidth(g.text, { bold: true }) - 6, BAR_H + 2 - rise, g.color, { bold: true })
      }
    },
  }
}
