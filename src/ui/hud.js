// Top bar: clock and day on the left, shop money on the right ("+L" gains float up).
import { drawText, textWidth, fill } from './draw.js'
import { formatTime } from '../world/clock.js'

const FLOAT_TIME = 1.2
export const BAR_H = 14

export function createHud(screen, shop, clock) {
  const gains = [] // { text, t }

  return {
    gain(amount) {
      gains.push({ text: `+L${amount}`, t: FLOAT_TIME })
    },
    update(dt) {
      for (const g of gains) g.t -= dt
      while (gains.length && gains[0].t <= 0) gains.shift()
    },
    draw(ctx) {
      const W = screen.width
      fill(ctx, 0, 0, W, BAR_H, 'K')
      fill(ctx, 0, BAR_H, W, 1, 'k')

      const time = formatTime(clock.hours)
      drawText(ctx, time, 5, 1, 'w', { bold: true })
      drawText(ctx, `Día ${clock.day}`, 5 + textWidth(time, { bold: true }) + 8, 1, 'G')

      const money = `L ${shop.money}`
      const mx = W - textWidth(money, { bold: true }) - 5
      drawText(ctx, money, mx, 1, 'y', { bold: true })
      for (const g of gains) {
        const rise = Math.round((1 - g.t / FLOAT_TIME) * 6)
        drawText(ctx, g.text, mx - textWidth(g.text, { bold: true }) - 6, BAR_H + 2 - rise, 'v', { bold: true })
      }
    },
  }
}
