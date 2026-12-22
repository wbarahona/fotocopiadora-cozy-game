// "Inventario": full-screen card to see what the shop has. Tabs: Artículos (stock, sold out
// and low first) and Equipo (where each machine is and how worn it is). Time stops while open.
import { panel, fill, button, buttonRect, contains, drawText, textWidth, BUTTON_H } from './draw.js'
import { drawSprite } from '../engine/sprite.js'
import { ICONS } from '../art/items.js'
import { ITEM } from '../data/catalog.js'
import { MACHINES, WARN_AT } from '../data/machines.js'
import { machineSprite } from '../art/machines.js'
import { BAR_H } from './hud.js'
import { inksOf } from '../data/ink.js'
import { drawInkBar } from './inkGauge.js'

export const LOW_STOCK = 3 // this many or fewer shows yellow
const ROW = 14
const MACHINE_ROW = 33

// Stock color: red when sold out, yellow when low, normal otherwise.
export const stockColor = (n) => (n === 0 ? 'r' : n <= LOW_STOCK ? 'y' : 'k')

export function createInventoryCard(screen, { shop }) {
  let open = false
  let tab = 'articulos'
  let page = 0
  let hits = [] // { rect, action }

  // Sold out first, then low, then the rest (by name inside each group).
  const items = () =>
    shop.inventory
      .filter((i) => !ITEM[i.id].forShop)
      .map((i) => ({ ...i, rank: i.stock === 0 ? 0 : i.stock <= LOW_STOCK ? 1 : 2 }))
      .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name))

  const machinesList = () => [
    ...shop.machines.map((e) => ({ entry: e, where: 'Tienda' })),
    ...shop.bodega.map((e) => ({ entry: e, where: 'Bodega' })),
  ]

  // Footer pager: '<', 'N de M', '>'.
  function pager(ctx, hit, x, w, fy, current, pages, action) {
    if (pages <= 1) return
    if (current > 0) {
      const prev = buttonRect('<', x + 5, fy)
      button(ctx, prev, 'B')
      hit(prev, [action, current - 1])
    }
    if (current < pages - 1) {
      const next = buttonRect('>', 0, fy)
      next.x = x + w - next.w - 5
      button(ctx, next, 'B')
      hit(next, [action, current + 1])
    }
    const label = `${current + 1} de ${pages}`
    drawText(ctx, label, x + Math.floor((w - textWidth(label)) / 2), fy + 2, 'g')
  }

  return {
    get visible() {
      return open
    },
    get hits() {
      return hits
    },
    open() {
      open = true
      tab = 'articulos'
      page = 0
    },
    close() {
      open = false
    },
    // Returns 'surtir' when the player wants to go order; every tap is consumed while open.
    tap(px, py) {
      if (!open) return null
      const hit = hits.find((h) => contains(h.rect, px, py))
      if (!hit) return 'consumed'
      const [kind, arg] = hit.action
      if (kind === 'tab') {
        tab = arg
        page = 0
      }
      if (kind === 'page') page = arg
      if (kind === 'close') open = false
      if (kind === 'surtir') {
        open = false
        return 'surtir'
      }
      return 'consumed'
    },

    draw(ctx) {
      if (!open) return
      hits = []
      const x = 2, y = BAR_H + 2, w = screen.width - 4, h = screen.height - y - 2
      const hit = (rect, action) => hits.push({ rect, action })
      panel(ctx, x, y, w, h, 'w')

      // Tabs and close.
      let tx = x + 4
      for (const [id, label] of [['articulos', 'Artículos'], ['maquinas', 'Equipo']]) {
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

      const footer = 46
      const fy = y + h - footer
      const by = y + h - BUTTON_H - 5
      fill(ctx, x + 1, by - 6, w - 2, 1, 'G')
      const money = `Caja: L${shop.money}`
      drawText(ctx, money, x + 5, by + 2, 'g')
      const surtir = buttonRect('Surtir', 0, by, 60)
      surtir.x = x + w - surtir.w - 5
      button(ctx, surtir, 'v')
      hit(surtir, ['surtir'])

      if (tab === 'articulos') {
        // Header, then rows: icon, name, price, how many there are.
        let cy = y + 26
        const stockRight = x + w - 5
        const priceRight = stockRight - textWidth('Agotado', { bold: true }) - 8
        drawText(ctx, 'Artículo', x + 16, cy, 'g')
        drawText(ctx, 'Precio', priceRight - textWidth('Precio'), cy, 'g')
        drawText(ctx, 'Hay', stockRight - textWidth('Hay'), cy, 'g')
        cy += 11
        const list = items()
        const perPage = Math.max(1, Math.floor((fy - 4 - cy) / ROW))
        const pages = Math.ceil(list.length / perPage)
        page = Math.min(page, pages - 1)
        list.slice(page * perPage, page * perPage + perPage).forEach((item, i) => {
          if (i % 2) fill(ctx, x + 3, cy, w - 6, ROW, 'e')
          drawSprite(ctx, ICONS[item.id], x + 5, cy + 3)
          drawText(ctx, item.name, x + 16, cy + 2, 'k')
          const price = `L${item.price}`
          drawText(ctx, price, priceRight - textWidth(price), cy + 2, 'K')
          const stock = item.stock === 0 ? 'Agotado' : String(item.stock)
          const color = stockColor(item.stock)
          if (color === 'y') fill(ctx, stockRight - textWidth(stock, { bold: true }) - 2, cy + 1, textWidth(stock, { bold: true }) + 3, 11, 'k')
          drawText(ctx, stock, stockRight - textWidth(stock, { bold: true }), cy + 2, color, { bold: true })
          cy += ROW
        })
        pager(ctx, hit, x, w, fy, page, pages, 'page')
        return
      }

      // Machines: picture, name, where it is, and its state or wear.
      let my = y + 26
      const list = machinesList()
      if (!list.length) drawText(ctx, 'No hay máquinas.', x + 5, my + 2, 'g')
      const perPage = Math.max(1, Math.floor((fy - 2 - my) / MACHINE_ROW))
      const pages = Math.max(1, Math.ceil(list.length / perPage))
      page = Math.min(page, pages - 1)
      for (const { entry, where } of list.slice(page * perPage, page * perPage + perPage)) {
        const m = MACHINES[entry.type]
        const sprite = machineSprite(entry.type, 'idle', entry)
        fill(ctx, x + 4, my, w - 8, 30, 'e')
        drawSprite(ctx, sprite, x + 7, my + 28 - sprite.length)
        const tx = x + 11 + Math.max(16, sprite[0].length)
        drawText(ctx, m.name, tx, my + 2, 'k', { bold: true })
        drawText(ctx, where, tx, my + 14, 'g')
        const right = x + w - 8
        let used = right // where the state or wear starts (the ink goes left of it)
        const state = (text, color) => {
          used = right - textWidth(text, { bold: true })
          drawText(ctx, text, used, my + 14, color, { bold: true })
        }
        if (entry.type === 'planta') {
          const d = entry.days ?? 0
          state(d >= 7 ? 'Se murió' : d >= 2 ? 'Necesita agua' : 'Bien', d >= 7 ? 'r' : d >= 2 ? 'Y' : 'V')
        } else if (entry.status === 'broken') state('Fuera de servicio', 'r')
        else if (entry.status === 'working' || entry.status === 'printing') state('Trabajando', 'B')
        else if (entry.status === 'ready') state('Listo', 'V')
        else if (entry.status === 'noPaper') state('Sin papel', 'r')
        else if (m.wear) {
          // Wear bar: green, yellow from 70% (time for maintenance).
          const wear = Math.round(entry.wear ?? 0)
          const label = `${wear}%`
          const barW = 32
          const bx = right - barW - textWidth(label) - 4
          used = bx
          fill(ctx, bx, my + 16, barW, 6, 'k')
          fill(ctx, bx + 1, my + 17, barW - 2, 4, 'G')
          fill(ctx, bx + 1, my + 17, Math.round(((barW - 2) * Math.min(100, wear)) / 100), 4, wear >= WARN_AT ? 'r' : 'V')
          drawText(ctx, label, right - textWidth(label), my + 14, wear >= WARN_AT ? 'r' : 'K')
        }
        // Its ink: a small bar per gauge, if there's room after where it is.
        const inks = inksOf(m)
        if (inks.length && entry.status !== 'broken') {
          const iw = inks.length * 15 + (inks.length - 1) * 3
          const ix = used - 5 - iw
          if (ix >= tx + textWidth(where) + 3) inks.forEach((c, n) => drawInkBar(ctx, ix + n * 18, my + 16, 15, 5, c, entry.ink?.[c] ?? 0))
        }
        my += MACHINE_ROW
      }
      pager(ctx, hit, x, w, fy, page, pages, 'page')
    },
  }
}
