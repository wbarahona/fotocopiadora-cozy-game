// Shop money at the top of the screen, with "+L" gains floating up.
import { drawText, textWidth, panel } from './draw.js'

const FLOAT_TIME = 1.2

export function createHud(screen, shop) {
  const gains = [] // { text, t }

  return {
    gain(amount) {
      gains.push({ text: `+L${amount}`, t: FLOAT_TIME })
    },
    update(dt) {
      for (const g of gains) g.t -= dt
      while (gains.length && gains[0].t <= 0) gains.shift()
    },
    draw(ctx, roomTop) {
      const text = `L ${shop.money}`
      const w = textWidth(text, { bold: true }) + 10
      const x = screen.width - w - 4
      const y = Math.max(2, roomTop - 15)
      panel(ctx, x, y, w, 13, 'K')
      drawText(ctx, text, x + 5, y + 1, 'y', { bold: true })
      // Gains float up to the left of the money box.
      for (const g of gains) {
        const rise = Math.round((1 - g.t / FLOAT_TIME) * 8)
        drawText(ctx, g.text, x - textWidth(g.text, { bold: true }) - 4, y + 1 - rise, 'v', { bold: true })
      }
    },
  }
}
