// Baleadas Tita's menu: a card that slides up from the bottom of the street view while the clerk
// is at the serving window. Tap a dish to add one (− takes one off), then Pedir; Cancelar walks
// him back without food. What he can't afford shakes. Time is stopped the whole meal.
import { panel, fill, button, buttonRect, contains, drawText, textWidth } from './draw.js'
import { drawSprite } from '../engine/sprite.js'
import { MENU, MAX_EACH, MAX_ORDER } from '../data/food.js'
import { FOOD_ICONS, FOOD_PALETTE } from '../art/food.js'
import { sfx } from '../audio/audio.js'

const ROW_H = 13
const SLIDE = 0.25 // seconds to slide in or out

export function createFoodCard(screen) {
  let open = null // { money, onOrder, onCancel }
  let qty = {}
  let shown = 0 // 0 hidden .. 1 fully up
  let closing = null // what to do once it's down
  let shake = null // { id, t }
  let hits = []

  const total = () => MENU.reduce((sum, m) => sum + (qty[m.id] ?? 0) * m.price, 0)
  const count = () => Object.values(qty).reduce((a, b) => a + b, 0)
  const hasFood = () => MENU.some((m) => !m.drink && qty[m.id])
  const close = (then) => {
    closing = then
  }
  const nope = (id) => {
    shake = { id, t: 0.4 }
    sfx('nope')
  }

  return {
    get visible() {
      return open !== null
    },
    // money: what he has; onOrder([{ id, n }], total); onCancel().
    open(money, onOrder, onCancel) {
      open = { money, onOrder, onCancel }
      qty = {}
      shown = 0
      closing = null
    },
    tap(px, py) {
      if (!open || closing || shown < 1) return
      const hit = hits.find((h) => contains(h.rect, px, py))
      if (!hit) return
      if (hit.kind === 'less') qty[hit.id] = Math.max(0, (qty[hit.id] ?? 0) - 1)
      if (hit.kind === 'dish') {
        const item = MENU.find((m) => m.id === hit.id)
        if ((qty[item.id] ?? 0) >= MAX_EACH || count() >= MAX_ORDER || total() + item.price > open.money) return nope(item.id)
        qty[item.id] = (qty[item.id] ?? 0) + 1
        sfx('tap')
      }
      if (hit.kind === 'order') {
        if (!hasFood()) return nope(null)
        const order = MENU.filter((m) => qty[m.id]).map((m) => ({ id: m.id, n: qty[m.id] }))
        const sum = total()
        const { onOrder } = open
        close(() => onOrder(order, sum))
      }
      if (hit.kind === 'cancel') {
        const { onCancel } = open
        close(() => onCancel())
      }
    },
    update(dt) {
      if (!open) return
      if (shake && (shake.t -= dt) <= 0) shake = null
      if (closing) {
        shown = Math.max(0, shown - dt / SLIDE)
        if (shown === 0) {
          const then = closing
          open = null
          closing = null
          then()
        }
      } else shown = Math.min(1, shown + dt / SLIDE)
    },
    draw(ctx) {
      if (!open) return
      hits = []
      const W = screen.width
      const h = 30 + MENU.length * ROW_H + 30
      const ease = 1 - (1 - shown) ** 3
      const x = 4, w = W - 8
      const y = Math.round(screen.height - ease * (h + 4))
      panel(ctx, x, y, w, h, 't') // faded yellow menu paper (the dishes' white edges show on it)
      // Title board, like the comedor's sign: red, "Baleadas" in white and "Tita" in yellow.
      panel(ctx, x + 4, y + 4, w - 8, 18, 'r')
      fill(ctx, x + 5, y + 5, w - 10, 1, 'R')
      const a = 'Baleadas', b = 'Tita'
      const tw = textWidth(a) + 4 + textWidth(b, { bold: true })
      const tx = Math.floor((W - tw) / 2)
      drawText(ctx, a, tx, y + 8, 'w')
      drawText(ctx, b, tx + textWidth(a) + 4, y + 8, 'y', { bold: true })
      drawText(ctx, 'Menú', x + 8, y + 24, 'g')
      const left = `Tiene L${open.money - total()}`
      drawText(ctx, left, x + w - 8 - textWidth(left), y + 24, 'g')

      MENU.forEach((m, i) => {
        const ry = y + 34 + i * ROW_H
        const n = qty[m.id] ?? 0
        const dx = shake?.id === m.id ? Math.round(Math.sin(shake.t * 60) * 2) : 0
        const afford = total() + m.price <= open.money
        const row = { x: x + 4, y: ry - 1, w: w - 30, h: ROW_H }
        if (n) fill(ctx, row.x, row.y, row.w, row.h - 1, 'u') // chosen
        drawSprite(ctx, FOOD_ICONS[m.id], x + 6 + dx, ry, FOOD_PALETTE)
        drawText(ctx, m.name, x + 21 + dx, ry + 1, afford || n ? 'k' : 'G')
        const price = `L${m.price}`
        drawText(ctx, price, x + w - 30 - textWidth(price) + dx, ry + 1, afford || n ? 'B' : 'G', { bold: true })
        hits.push({ rect: row, kind: 'dish', id: m.id })
        if (n) {
          const less = { ...buttonRect('-', x + w - 26, ry - 1, 11, 2), h: ROW_H - 1 }
          button(ctx, less, 'g')
          drawText(ctx, `${n}`, x + w - 11, ry + 1, 'k', { bold: true })
          hits.push({ rect: less, kind: 'less', id: m.id })
        }
      })

      const by = y + h - 20
      const cancel = buttonRect('Cancelar', x + 6, by, 70)
      const orderLabel = total() ? `Pedir L${total()}` : 'Pedir'
      const order = buttonRect(orderLabel, 0, by, 80)
      order.x = x + w - 6 - order.w + (shake && shake.id === null ? Math.round(Math.sin(shake.t * 60) * 2) : 0)
      button(ctx, cancel, 'r')
      button(ctx, order, hasFood() ? 'v' : 'g')
      hits.push({ rect: cancel, kind: 'cancel' }, { rect: order, kind: 'order' })
    },
  }
}
