// A gift card shown once over the shop (see src/gift.js). Time stops while it's open.
import { panel, fill, button, buttonRect, contains, drawText, textWidth } from './draw.js'
import { wrapText } from '../engine/text.js'

export function createGiftCard(screen) {
  let gift = null // { money, lines }
  let btn = null
  let time = 0
  return {
    get visible() {
      return gift !== null
    },
    get hits() {
      return btn
    },
    show(g) {
      gift = g
      time = 0
    },
    tap(px, py) {
      if (btn && contains(btn, px, py)) gift = null
    },
    update(dt) {
      time += dt
    },
    draw(ctx) {
      if (!gift) return
      const W = screen.width
      const w = W - 16
      const lines = gift.lines.flatMap((l) => wrapText(l, w - 20))
      const h = 88 + lines.length * 10 + 24
      const x = 8, y = Math.floor((screen.height - h) / 2)
      const center = (text, ty, color, bold) => drawText(ctx, text, Math.floor((W - textWidth(text, { bold })) / 2), ty, color, { bold })
      panel(ctx, x, y, w, h, 'w')
      // The card: red, with a gold ribbon and bow, and a shine crossing it now and then.
      const c = { x: x + 10, y: y + 8, w: w - 20, h: 70 }
      panel(ctx, c.x, c.y, c.w, c.h, 'r')
      fill(ctx, c.x + 1, c.y + 1, c.w - 2, 2, 'p')
      fill(ctx, c.x + 18, c.y + 1, 8, c.h - 2, 'y')
      fill(ctx, c.x + 1, c.y + 16, c.w - 2, 6, 'y')
      fill(ctx, c.x + 1, c.y + 21, c.w - 2, 1, 'Y')
      for (const [dx, dw] of [[8, 13], [23, 13]]) panel(ctx, c.x + dx, c.y + 10, dw, 12, 'y', 'Y') // bow
      panel(ctx, c.x + 18, c.y + 13, 8, 8, 'Y', 'O')
      const sx = ((time * 70) % (c.w + 80)) - 10
      ctx.save()
      ctx.beginPath()
      ctx.rect(c.x + 1, c.y + 1, c.w - 2, c.h - 2)
      ctx.clip()
      ctx.globalAlpha = 0.3
      for (let i = 0; i < c.h; i++) fill(ctx, c.x + Math.round(sx) - Math.floor(i / 2), c.y + i, 7, 1, 'w')
      ctx.globalAlpha = 1
      ctx.restore()
      drawText(ctx, 'Tarjeta de regalo', c.x + 42, c.y + 3, 'w', { bold: true })
      const amount = `L ${gift.money}`
      panel(ctx, c.x + 62, c.y + 30, 76, 20, 'w', 'R')
      drawText(ctx, amount, c.x + 100 - Math.floor(textWidth(amount, { bold: true }) / 2), c.y + 35, 'r', { bold: true })
      drawText(ctx, 'Para usted, con cariño', c.x + 36, c.y + 55, 'w')
      lines.forEach((l, i) => drawText(ctx, l, x + 10, y + 84 + i * 10, 'k'))
      btn = buttonRect('¡Gracias!', 0, y + h - 20, 80)
      btn.x = Math.floor((W - btn.w) / 2)
      button(ctx, btn, 'v')
    },
  }
}
