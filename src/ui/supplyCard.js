// "Surtir": full-screen card to order supplies. Tabs: Catálogo (suppliers and their goods)
// and Mejoras (coming soon). One supplier per order; one pending delivery at a time.
import { panel, fill, button, buttonRect, contains, drawText, textWidth, BUTTON_H } from './draw.js'
import { drawSprite } from '../engine/sprite.js'
import { ICONS, LOGOS } from '../art/items.js'
import { ITEM, SUPPLIERS, SUPPLIERS_CLOSE, unitCost, packSize, packCost } from '../data/catalog.js'
import { MACHINES } from '../data/machines.js'
import { machineSprite } from '../art/machines.js'
import { BAR_H } from './hud.js'

const ROW = 14
const SHAKE_TIME = 0.4

export function createSupplyCard(screen, { shop, clock }) {
  let open = false
  let tab = 'catalogo'
  let supplier = SUPPLIERS[0]
  let page = 0
  let cart = {} // itemId -> packs
  let shake = null // { id, t }
  let hits = [] // { rect, action }
  let bought = 0 // seconds left showing "¡En la bodega!"

  const closed = () => clock.hours >= SUPPLIERS_CLOSE
  const pending = () => shop.delivery !== null
  const total = () => Object.entries(cart).reduce((sum, [id, n]) => sum + packCost(supplier, id) * n, 0)
  const shakeIt = (id) => {
    shake = { id, t: SHAKE_TIME }
  }

  function act(action) {
    const [kind, arg] = action
    if (kind === 'close') open = false
    else if (kind === 'tab') tab = arg
    else if (kind === 'supplier') {
      if (arg !== supplier) cart = {} // one supplier per order
      supplier = arg
      page = 0
    } else if (kind === 'page') page = arg
    else if (kind === 'plus' || kind === 'minus') {
      if (closed() || pending()) return shakeIt(arg)
      const n = cart[arg] ?? 0
      if (kind === 'minus') {
        if (n > 0) cart[arg] = n - 1
        else shakeIt(arg)
        return
      }
      if (total() + packCost(supplier, arg) > shop.money) return shakeIt(arg) // can't afford it
      cart[arg] = n + 1
    } else if (kind === 'machine') {
      if (MACHINES[arg].price > shop.money) return shakeIt(arg)
      bought = 1.6
      return { type: 'buyMachine', machine: arg }
    } else if (kind === 'buy') {
      if (closed() || pending() || total() === 0) return shakeIt('buy')
      return { type: 'order', supplier, items: Object.fromEntries(Object.entries(cart).filter(([, n]) => n > 0).map(([id, n]) => [id, n * packSize(supplier, id)])), cost: total() }
    }
  }

  return {
    get visible() {
      return open
    },
    open() {
      open = true
      tab = 'catalogo'
    },
    close() {
      open = false
    },
    // Last drawn tap regions ({ rect, action }), for tests.
    get hits() {
      return hits
    },
    // After an order is placed the cart empties.
    clearCart() {
      cart = {}
    },
    update(dt) {
      if (shake && (shake.t -= dt) <= 0) shake = null
      if (bought > 0) bought -= dt
    },

    // Returns an order { type: 'order', supplier, items, cost } or null; every tap is consumed while open.
    tap(px, py) {
      if (!open) return null
      const hit = hits.find((h) => contains(h.rect, px, py))
      const result = hit ? act(hit.action) : null
      return result?.type === 'order' || result?.type === 'buyMachine' ? result : null // only purchases leave the card
    },

    draw(ctx) {
      if (!open) return
      hits = []
      const W = screen.width
      const x = 2, y = BAR_H + 2, w = W - 4, h = screen.height - y - 2
      const dx = (id) => (shake?.id === id ? Math.round(Math.sin(shake.t * 60) * 2) : 0)
      const hit = (rect, action) => hits.push({ rect, action })
      panel(ctx, x, y, w, h, 'w')

      // Tabs and close.
      let tx = x + 4
      for (const [id, label] of [['catalogo', 'Catálogo'], ['mejoras', 'Mejoras']]) {
        const r = buttonRect(label, tx, y + 4)
        button(ctx, r, tab === id ? 'B' : 'g')
        hit(r, ['tab', id])
        tx += r.w + 3
      }
      const close = buttonRect('X', 0, y + 4)
      close.x = x + w - close.w - 4
      button(ctx, close, 'r')
      hit(close, ['close'])
      fill(ctx, x + 1, y + 21, w - 2, 1, 'G')

      if (tab === 'mejoras') {
        // Machines: picture, name, features, price, Comprar. They go to the bodega.
        let my = y + 26
        for (const [type, m] of Object.entries(MACHINES)) {
          if (!m.price) continue
          const ox = dx(type)
          const sprite = machineSprite(type)
          fill(ctx, x + 4, my, w - 8, 30, 'e')
          drawSprite(ctx, sprite, x + 7 + ox, my + 28 - sprite.length)
          drawText(ctx, m.name, x + 27 + ox, my + 2, 'k', { bold: true })
          drawText(ctx, m.features, x + 27 + ox, my + 13, 'g')
          const buy = buttonRect(`L${m.price}`, 0, my + 14)
          buy.x = x + w - buy.w - 8
          button(ctx, buy, m.price > shop.money ? 'g' : 'v', { dx: ox })
          hit(buy, ['machine', type])
          my += 33
        }
        drawText(ctx, `Caja: L${shop.money}`, x + 5, y + h - 14, 'g')
        if (bought > 0) drawText(ctx, '¡Está en la bodega!', x + 5, y + h - 26, 'V', { bold: true })
        return
      }

      // Supplier logos.
      SUPPLIERS.forEach((s, i) => {
        const r = { x: x + 3 + i * 36, y: y + 25, w: 34, h: 22 }
        if (s === supplier) fill(ctx, r.x - 1, r.y - 1, r.w + 2, r.h + 2, 'y')
        drawSprite(ctx, LOGOS[s.id], r.x + 1, r.y + 1)
        hit(r, ['supplier', s])
      })

      // Supplier name and hours.
      let cy = y + 51
      drawText(ctx, supplier.name, x + 5, cy, 'B', { bold: true })
      const status = closed() ? 'Cerrado' : 'Abierto hasta 7 p. m.'
      drawText(ctx, status, x + w - textWidth(status) - 5, cy, closed() ? 'r' : 'V')
      cy += 11
      if (supplier.pack > 1) {
        drawText(ctx, 'Solo vende por paquete.', x + 5, cy, 'g')
        cy += 10
      }

      // Items, a page at a time.
      const footer = 46
      const perPage = Math.max(1, Math.floor((y + h - footer - cy) / ROW))
      const pages = Math.ceil(supplier.items.length / perPage)
      page = Math.min(page, pages - 1)
      const shown = supplier.items.slice(page * perPage, page * perPage + perPage)
      for (const id of shown) {
        const item = ITEM[id]
        const ox = dx(id)
        const greyed = closed() || pending()
        drawSprite(ctx, ICONS[id], x + 5 + ox, cy + 3)
        drawText(ctx, item.name, x + 16 + ox, cy + 2, greyed ? 'g' : 'k')
        const n = packSize(supplier, id)
        const price = n > 1 ? `${n}xL${unitCost(supplier, id)}` : `L${unitCost(supplier, id)}`
        // stepper: [-] qty [+], right-aligned
        const plus = { x: x + w - 17, y: cy, w: 12, h: 12, label: '+' }
        const qty = String(cart[id] ?? 0)
        const minus = { x: plus.x - 26, y: cy, w: 12, h: 12, label: '-' }
        drawText(ctx, price, minus.x - textWidth(price) - 4 + ox, cy + 2, 'K')
        button(ctx, minus, greyed ? 'g' : 'K', { dx: ox })
        drawText(ctx, qty, minus.x + 13 + Math.floor((13 - textWidth(qty, { bold: true })) / 2) + ox, cy + 2, 'B', { bold: true })
        button(ctx, plus, greyed ? 'g' : 'V', { dx: ox })
        hit(minus, ['minus', id])
        hit(plus, ['plus', id])
        cy += ROW
      }

      // Pages.
      const fy = y + h - footer
      if (pages > 1) {
        const prev = buttonRect('<', x + 5, fy)
        const next = buttonRect('>', 0, fy)
        next.x = x + w - next.w - 5
        if (page > 0) {
          button(ctx, prev, 'B')
          hit(prev, ['page', page - 1])
        }
        if (page < pages - 1) {
          button(ctx, next, 'B')
          hit(next, ['page', page + 1])
        }
        const label = `${page + 1} de ${pages}`
        drawText(ctx, label, x + Math.floor((w - textWidth(label)) / 2), fy + 2, 'g')
      }

      // Total, money and Comprar (or the pending delivery).
      const by = y + h - BUTTON_H - 5
      fill(ctx, x + 1, by - 13, w - 2, 1, 'G')
      if (pending()) {
        drawText(ctx, 'Pedido en camino...', x + 5, by + 2, 'B', { bold: true })
        return
      }
      const t = total()
      drawText(ctx, `Total: L${t}`, x + 5, by - 11, t > 0 ? 'k' : 'g', { bold: true })
      const money = `Caja: L${shop.money}`
      drawText(ctx, money, x + w - textWidth(money) - 5, by - 11, 'g')
      if (closed()) {
        drawText(ctx, 'Los proveedores ya cerraron.', x + 5, by + 2, 'r')
        return
      }
      const buy = buttonRect('Comprar', 0, by, 70)
      buy.x = x + w - buy.w - 5
      button(ctx, buy, t === 0 ? 'g' : 'v', { dx: dx('buy') })
      hit(buy, ['buy'])
    },
  }
}
