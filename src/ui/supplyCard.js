// "Surtir": full-screen card to order supplies. Tabs: Catálogo (suppliers and their goods) and
// Mejoras (machines, decoration, recargas). A cart per supplier, one order for all of them
// (Comprar shows Su pedido first); one pending delivery at a time.
import { sfx } from '../audio/audio.js'
import { panel, fill, button, buttonRect, contains, drawText, textWidth, BUTTON_H } from './draw.js'
import { drawSprite } from '../engine/sprite.js'
import { ICONS, LOGOS } from '../art/items.js'
import { ITEM, SUPPLIERS, SUPPLIERS_CLOSE, unitCost, packSize, packCost } from '../data/catalog.js'
import { MACHINES } from '../data/machines.js'
import { machineSprite } from '../art/machines.js'
import { CARRIERS, CARRIER_IDS, PHONE_PRICE, SALDO_PACKS, SALDO_DISCOUNT, saldoCost } from '../data/recargas.js'
import { LOGOS as PHONE_LOGOS, SMALL_PHONES } from '../art/recargas.js'
import { BAR_H } from './hud.js'
import { LOW_STOCK } from './inventoryCard.js'

const ROW = 14
const SHAKE_TIME = 0.4

// onInfo(type): open a machine's fact sheet (tapping its row anywhere but the price button).
export function createSupplyCard(screen, { shop, clock, onInfo = () => {} }) {
  let open = false
  let tab = 'catalogo'
  let supplier = SUPPLIERS[0]
  let page = 0
  // One cart per supplier (supplierId -> itemId -> packs); a single order buys them all.
  let carts = {}
  const cartOf = (s) => (carts[s.id] ??= {})
  let shake = null // { id, t }
  let hits = [] // { rect, action }
  let bought = 0 // seconds left showing "¡En la bodega!"
  let upgradePage = 0
  let upgradeKind = 'equipo' // Mejoras: 'equipo' (machines) | 'decoracion' | 'recargas'
  let confirmBuy = null // waiting for "¿Comprar?": a machine type, or { name, price, question?, result } (a recargas phone, saldo)
  let review = null // Comprar shows the whole order first: { page }

  const closed = () => clock.hours >= SUPPLIERS_CLOSE
  const pending = () => shop.delivery !== null
  const supplierTotal = (s) => Object.entries(carts[s.id] ?? {}).reduce((sum, [id, n]) => sum + packCost(s, id) * n, 0)
  const total = () => SUPPLIERS.reduce((sum, s) => sum + supplierTotal(s), 0)
  const packsIn = (s) => Object.values(carts[s.id] ?? {}).reduce((a, b) => a + b, 0)
  const inCart = () => SUPPLIERS.filter((s) => packsIn(s) > 0)
  // Units of an item already in any supplier's cart (on its way once ordered).
  const coming = (id) => SUPPLIERS.reduce((sum, s) => sum + (carts[s.id]?.[id] ?? 0) * packSize(s, id), 0)

  // The whole cart as one order: items merged (in units), the supplier with the biggest
  // share sends the delivery man.
  function order() {
    const items = {}
    for (const s of inCart())
      for (const [id, n] of Object.entries(carts[s.id])) if (n > 0) items[id] = (items[id] ?? 0) + n * packSize(s, id)
    const suppliers = inCart().sort((a, b) => supplierTotal(b) - supplierTotal(a))
    return { type: 'order', supplier: suppliers[0], suppliers, items, cost: total() }
  }
  const shakeIt = (id) => {
    shake = { id, t: SHAKE_TIME }
    sfx('nope')
  }

  function act(action) {
    const [kind, arg] = action
    if (kind === 'close') open = false
    else if (kind === 'tab') {
      tab = arg
      review = null
    }
    else if (kind === 'supplier') {
      supplier = arg // each supplier keeps its own cart
      page = 0
    } else if (kind === 'page') page = arg
    else if (kind === 'upage') upgradePage = arg
    else if (kind === 'ukind') {
      upgradeKind = arg
      upgradePage = 0
    }
    else if (kind === 'plus' || kind === 'minus') {
      if (closed() || pending()) return shakeIt(arg)
      const cart = cartOf(supplier)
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
      confirmBuy = arg // ask first
    } else if (kind === 'info') onInfo(arg)
    else if (kind === 'phone') {
      if (PHONE_PRICE > shop.money) return shakeIt(arg)
      confirmBuy = { name: `Teléfono ${CARRIERS[arg].name}`, price: PHONE_PRICE, result: { type: 'buyPhone', carrier: arg } }
    } else if (kind === 'saldo') {
      const [carrier, face] = arg
      if (saldoCost(face) > shop.money) return shakeIt(`${carrier}${face}`)
      // Ask first, like any purchase.
      confirmBuy = { name: `Saldo ${CARRIERS[carrier].name}`, price: saldoCost(face), question: `¿Cargar L${face} de saldo por L${saldoCost(face)}?`, result: { type: 'buySaldo', carrier, face } }
    } else if (kind === 'confirm') {
      const want = confirmBuy
      confirmBuy = null
      if (!arg) return
      if (typeof want === 'object') return want.result
      bought = 1.6
      return { type: 'buyMachine', machine: want }
    } else if (kind === 'buy') {
      if (closed() || pending() || total() === 0) return shakeIt('buy')
      review = { page: 0 } // what's coming from whom, before ordering
    } else if (kind === 'rpage') review.page = arg
    else if (kind === 'back') review = null
    else if (kind === 'order') {
      review = null
      return order()
    }
  }

  // Comprar → "Su pedido": every item by supplier (in units) with what it costs, the total and
  // the money, then Volver (keep shopping) or Pedir.
  function drawReview(ctx, x, y, w, h, hit) {
    drawText(ctx, 'Su pedido', x + 5, y + 26, 'B', { bold: true })
    const lines = inCart().flatMap((s) => [
      { s },
      ...Object.entries(carts[s.id])
        .filter(([, n]) => n > 0)
        .map(([id, n]) => ({ s, id, units: n * packSize(s, id), cost: n * packCost(s, id) })),
    ])
    const top = y + 40
    const footer = 46
    const perPage = Math.max(2, Math.floor((y + h - footer - 16 - top) / ROW))
    const pages = Math.ceil(lines.length / perPage)
    review.page = Math.min(review.page, pages - 1)
    let cy = top
    for (const l of lines.slice(review.page * perPage, review.page * perPage + perPage)) {
      if (!l.id) {
        // The supplier and its share.
        fill(ctx, x + 4, cy, w - 8, 12, 'e')
        drawText(ctx, l.s.name, x + 7, cy + 2, 'K', { bold: true })
        const sub = `L${supplierTotal(l.s)}`
        drawText(ctx, sub, x + w - textWidth(sub, { bold: true }) - 7, cy + 2, 'K', { bold: true })
      } else {
        drawSprite(ctx, ICONS[l.id], x + 10, cy + 3)
        drawText(ctx, ITEM[l.id].name, x + 22, cy + 2, 'k')
        const cost = `L${l.cost}`
        const cw = textWidth(cost)
        drawText(ctx, cost, x + w - cw - 7, cy + 2, 'k')
        const units = `x${l.units}`
        drawText(ctx, units, x + w - 7 - 36 - textWidth(units), cy + 2, 'g')
      }
      cy += ROW
    }

    // Pages.
    const fy = y + h - footer - 16
    if (pages > 1) {
      const prev = buttonRect('<', x + 5, fy)
      const next = buttonRect('>', 0, fy)
      next.x = x + w - next.w - 5
      if (review.page > 0) {
        button(ctx, prev, 'B')
        hit(prev, ['rpage', review.page - 1])
      }
      if (review.page < pages - 1) {
        button(ctx, next, 'B')
        hit(next, ['rpage', review.page + 1])
      }
      const label = `${review.page + 1} de ${pages}`
      drawText(ctx, label, x + Math.floor((w - textWidth(label)) / 2), fy + 2, 'g')
    }

    // Total, money, Volver and Pedir.
    const by = y + h - BUTTON_H - 5
    fill(ctx, x + 1, by - 13, w - 2, 1, 'G')
    drawText(ctx, `Total: L${total()}`, x + 5, by - 11, 'k', { bold: true })
    const money = `Caja: L${shop.money}`
    drawText(ctx, money, x + w - textWidth(money) - 5, by - 11, 'g')
    const back = buttonRect('Volver', x + 5, by, 70)
    button(ctx, back, 'B')
    hit(back, ['back'])
    const buy = buttonRect('Pedir', 0, by, 70)
    buy.x = x + w - buy.w - 5
    button(ctx, buy, 'v')
    hit(buy, ['order'])
  }

  return {
    get visible() {
      return open
    },
    open() {
      open = true
      tab = 'catalogo'
      confirmBuy = null
      review = null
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
      carts = {}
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
      return ['order', 'buyMachine', 'buyPhone', 'buySaldo'].includes(result?.type) ? result : null // only purchases leave the card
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
        // Sub-tabs: Equipo (machines), Decoración and Recargas, splitting the row in equal parts so
        // they always fit the card (a label too wide for its part drops the bold).
        const kinds = [['equipo', 'Equipo'], ['decoracion', 'Decoración'], ['recargas', 'Recargas']]
        const gap = 3, kw = Math.floor((w - 8 - gap * (kinds.length - 1)) / kinds.length)
        kinds.forEach(([id, label], i) => {
          const bold = textWidth(label, { bold: true }) <= kw - 4
          const r = { ...buttonRect(label, 0, y + 25, 0, 0, bold), x: x + 4 + i * (kw + gap), w: kw }
          button(ctx, r, upgradeKind === id ? 'K' : 'G', { textColor: upgradeKind === id ? 'w' : 'K' })
          hit(r, ['ukind', id])
        })
        let my = y + 44
        if (upgradeKind === 'recargas') {
          // One phone per carrier (it sits on the register counter), then saldo for it.
          for (const c of CARRIER_IDS) {
            const phone = shop.phones[c]
            const ox = dx(c)
            fill(ctx, x + 4, my, w - 8, 30, 'e')
            drawSprite(ctx, SMALL_PHONES[c], x + 8 + ox, my + 9)
            drawSprite(ctx, PHONE_LOGOS[c], x + 20 + ox, my + 3)
            drawText(ctx, phone ? `Saldo L${phone.saldo}` : 'Para recargas', x + 20 + ox, my + 17, phone ? 'V' : 'g')
            if (!phone) {
              const buy = buttonRect(`L${PHONE_PRICE}`, 0, my + 8)
              buy.x = x + w - buy.w - 8
              button(ctx, buy, PHONE_PRICE > shop.money ? 'g' : 'v', { dx: ox })
              hit(buy, ['phone', c])
            } else {
              let bx = x + w - 8
              for (const face of [...SALDO_PACKS].reverse()) {
                const b = buttonRect(`+${face}`, 0, my + 8, 0, 4)
                b.x = bx - b.w
                bx = b.x - 3
                button(ctx, b, saldoCost(face) > shop.money ? 'g' : 'B', { dx: dx(`${c}${face}`) })
                hit(b, ['saldo', [c, face]])
              }
            }
            my += 33
          }
          // What each load really costs, and what it earns once it's all sent to customers.
          drawText(ctx, `Saldo con ${Math.round(SALDO_DISCOUNT * 100)}% de descuento:`, x + 5, my + 2, 'k')
          SALDO_PACKS.forEach((face, i) => {
            const cost = saldoCost(face)
            drawText(ctx, `L${face} de saldo le cuesta L${cost}`, x + 5, my + 13 + i * 20, 'g')
            drawText(ctx, `(gana L${face - cost} al venderlo todo)`, x + 9, my + 23 + i * 20, 'V')
          })
          drawText(ctx, `Caja: L${shop.money}`, x + 5, y + h - 14, 'g')
        }
        // Picture, name, features, price, Comprar. Everything bought goes to the bodega.
        const forSale = upgradeKind === 'recargas' ? [] : Object.entries(MACHINES).filter(([, m]) => m.price && (m.kind === 'deco') === (upgradeKind === 'decoracion'))
        const perPage = Math.max(1, Math.floor((h - 44 - 46) / 33))
        const pages = Math.ceil(forSale.length / perPage)
        upgradePage = Math.min(upgradePage, pages - 1)
        for (const [type, m] of forSale.slice(upgradePage * perPage, upgradePage * perPage + perPage)) {
          const ox = dx(type)
          const sprite = machineSprite(type)
          fill(ctx, x + 4, my, w - 8, 30, 'e')
          drawSprite(ctx, sprite, x + 7 + ox, my + 28 - sprite.length)
          const tx = x + 11 + Math.max(16, sprite[0].length) + ox // text starts after the picture (wider for the plotter)
          drawText(ctx, m.name, tx, my + 2, 'k', { bold: true })
          drawText(ctx, m.features, tx, my + 13, 'g')
          const buy = buttonRect(`L${m.price}`, 0, my + 14)
          buy.x = x + w - buy.w - 8
          button(ctx, buy, m.price > shop.money ? 'g' : 'v', { dx: ox })
          hit(buy, ['machine', type])
          hit({ x: x + 4, y: my, w: w - 8, h: 30 }, ['info', type]) // the rest of the row: its Ficha
          my += 33
        }
        if (pages > 1 && upgradeKind !== 'recargas') {
          const fy = y + h - 44
          if (upgradePage > 0) {
            const prev = buttonRect('<', x + 5, fy)
            button(ctx, prev, 'B')
            hit(prev, ['upage', upgradePage - 1])
          }
          if (upgradePage < pages - 1) {
            const next = buttonRect('>', 0, fy)
            next.x = x + w - next.w - 5
            button(ctx, next, 'B')
            hit(next, ['upage', upgradePage + 1])
          }
          const label = `${upgradePage + 1} de ${pages}`
          drawText(ctx, label, x + Math.floor((w - textWidth(label)) / 2), fy + 2, 'g')
        }
        if (upgradeKind !== 'recargas') drawText(ctx, `Caja: L${shop.money}`, x + 5, y + h - 14, 'g')
        if (bought > 0) drawText(ctx, '¡Está en la bodega!', x + 5, y + h - 26, 'V', { bold: true })

        // Confirm the purchase.
        if (confirmBuy) {
          const m = typeof confirmBuy === 'object' ? confirmBuy : MACHINES[confirmBuy]
          const cw = 170, ch = 52, cx = Math.floor((W - cw) / 2), cy = Math.floor((screen.height - ch) / 2)
          panel(ctx, cx, cy, cw, ch, 'w')
          drawText(ctx, m.name, cx + 6, cy + 5, 'B', { bold: true })
          drawText(ctx, m.question ?? `¿Comprar por L${m.price}?`, cx + 6, cy + 16, 'k')
          const yes = buttonRect('Sí', cx + 6, cy + ch - 19, 60)
          const no = buttonRect('No', 0, cy + ch - 19, 60)
          no.x = cx + cw - no.w - 6
          button(ctx, yes, 'v')
          button(ctx, no, 'r')
          hits = [{ rect: yes, action: ['confirm', true] }, { rect: no, action: ['confirm', false] }]
        }
        return
      }

      if (review) return drawReview(ctx, x, y, w, h, hit)

      // Supplier logos.
      SUPPLIERS.forEach((s, i) => {
        const r = { x: x + 3 + i * 36, y: y + 25, w: 34, h: 22 }
        if (s === supplier) fill(ctx, r.x - 1, r.y - 1, r.w + 2, r.h + 2, 'y')
        drawSprite(ctx, LOGOS[s.id], r.x + 1, r.y + 1)
        // Something in this supplier's cart: a yellow dot with how many.
        const n = packsIn(s)
        if (n > 0) {
          const label = String(n)
          const bw = Math.max(9, textWidth(label) + 3)
          fill(ctx, r.x + r.w - bw + 2, r.y - 3, bw, 10, 'k')
          fill(ctx, r.x + r.w - bw + 3, r.y - 2, bw - 2, 8, 'y')
          drawText(ctx, label, r.x + r.w - bw + 3 + Math.floor((bw - 2 - textWidth(label)) / 2), r.y - 3, 'k')
        }
        hit(r, ['supplier', s])
      })

      // Supplier name and hours.
      let cy = y + 51
      drawText(ctx, supplier.name, x + 5, cy, 'B', { bold: true })
      const roomy = textWidth(supplier.name, { bold: true }) + textWidth('Abierto hasta 7 p. m.') < w - 16
      const status = closed() ? 'Cerrado' : roomy ? 'Abierto hasta 7 p. m.' : 'Abierto'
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
        drawSprite(ctx, ICONS[id], x + 4 + ox, cy + 3)
        // How many the shop has: a small badge after the icon (red sold out, yellow low),
        // and, joined to it in green, how many are already in a cart (this supplier's or another's).
        const have = shop.inventory.find((i) => i.id === id)?.stock ?? 0
        const badge = String(Math.min(99, have))
        const bw = textWidth(badge) + 2
        const more = coming(id)
        const extra = more ? `+${more}` : ''
        const ew = more ? textWidth(extra, { bold: true }) + 2 : 0
        const bx = x + 14 + Math.floor((14 - bw) / 2) + ox
        fill(ctx, bx, cy + 2, bw, 10, have === 0 ? 'r' : have <= LOW_STOCK ? 'y' : 'K')
        drawText(ctx, badge, bx + 1, cy + 2, have > 0 && have <= LOW_STOCK ? 'k' : 'w')
        if (more) {
          fill(ctx, bx + bw, cy + 2, ew, 10, 'V')
          drawText(ctx, extra, bx + bw + 1, cy + 2, 'w', { bold: true })
        }
        const n = packSize(supplier, id)
        const price = n > 1 ? `${n}xL${unitCost(supplier, id)}` : `L${unitCost(supplier, id)}`
        // stepper: [-] qty [+], right-aligned
        const plus = { x: x + w - 17, y: cy, w: 12, h: 12, label: '+' }
        const qty = String(cartOf(supplier)[id] ?? 0)
        const minus = { x: plus.x - 26, y: cy, w: 12, h: 12, label: '-' }
        const priceX = minus.x - textWidth(price) - 4
        // The name, cut with "..." if it would run into the price.
        const nameX = Math.max(x + 30, bx - ox + bw + ew + 2)
        const room = priceX - 3 - nameX
        let name = item.name
        if (textWidth(name) > room) {
          while (name.length > 1 && textWidth(name.trimEnd() + '...') > room) name = name.slice(0, -1)
          name = name.trimEnd() + '...'
        }
        drawText(ctx, name, nameX + ox, cy + 2, greyed ? 'g' : 'k')
        drawText(ctx, price, priceX + ox, cy + 2, 'K')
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
        // On its way, or already here waiting to be unpacked.
        if (shop.delivery.state === 'dropped') {
          drawText(ctx, 'Su pedido llegó: toque las', x + 5, by - 8, 'B', { bold: true })
          drawText(ctx, 'cajas junto a la puerta.', x + 5, by + 2, 'B', { bold: true })
        } else drawText(ctx, 'Pedido en camino...', x + 5, by + 2, 'B', { bold: true })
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
      const from = inCart().length
      if (from > 1) drawText(ctx, `De ${from} proveedores`, x + 5, by + 2, 'g')
      const buy = buttonRect('Comprar', 0, by, 70)
      buy.x = x + w - buy.w - 5
      button(ctx, buy, t === 0 ? 'g' : 'v', { dx: dx('buy') })
      hit(buy, ['buy'])
    },
  }
}
