// Bodega (storeroom): bought machines wait here. Drag one into the shop (behind the counter)
// to place it; hold a placed machine to move it; drag it back onto the panel to store it;
// select a stored one to sell it (after confirming). Time stops while it's open.
import { panel, fill, button, buttonRect, contains, drawText, textWidth } from './draw.js'
import { drawSprite } from '../engine/sprite.js'
import { chairOf } from '../data/ciber.js'
import { MACHINES } from '../data/machines.js'
import { machineSprite } from '../art/machines.js'
import { PALETTE } from '../art/palette.js'
import { wrapText } from '../engine/text.js'

const LINE = 10
const TIPS_TOP = 86 // where the how-to starts (below the selected machine and Vender)
// How to use this view, shown under the stored machines.
const HOW_TO = [
  '- Para ponerlo: toque un equipo, sosténgalo y arrástrelo a la tienda.',
  '- Para guardarlo: tóquelo en la tienda, sosténgalo y arrástrelo aquí.',
  '- Toque un equipo guardado para ver su ficha y venderlo.',
]
const CELL = 36
const COLLAPSED_H = 20 // the strip left while dragging, so the whole shop shows
const SLIDE_SPEED = 700 // pixels per second when the card shrinks or grows
const HOLD_TIME = 0.35 // seconds to hold a placed machine before it lifts
const DRAG_START = 4 // pixels before a press on a cell becomes a drag

// api: toTile(x, y) → { tx, ty, sx, sy } | null, machines (see world/machines.js),
// onSold(amount), canLift(entry), machineAt(x, y): the placed machine drawn there, onInfo(type): its fact sheet (a tap on a stored one, not a drag)
export function createBodega(screen, { shop, api }) {
  // The how-to lines decide how tall the card is.
  const tipLines = HOW_TO.flatMap((tip) => wrapText(tip, screen.width - 16))
  const PANEL_H = TIPS_TOP + tipLines.length * LINE + 4
  let open = false
  let page = 0
  let selected = null // stored entry picked in the panel
  let confirm = null // stored entry waiting for "¿Vender?"
  let press = null // { x, y, stored?, placed?, t }
  let drag = null // { entry, from: 'bodega' | 'world', x, y, origin }
  let hits = []
  // While dragging the card shrinks to a strip (the shop shows whole); tap it to open it again.
  let collapsed = false
  let shownH = PANEL_H

  const panelTop = () => screen.height - Math.round(shownH) - 2
  const onPanel = (y) => y >= panelTop()

  function drop(x, y) {
    const { entry, from, origin } = drag
    drag = null
    if (onPanel(y)) {
      if (from === 'world') api.machines.store(entry) // dragged back: store it
      return
    }
    const t = api.toTile(x, y)
    const ok = t && api.machines.canPlace(entry.type, t.tx, t.ty)
    if (from === 'bodega') {
      if (ok) api.machines.place(entry, t.tx, t.ty)
      return
    }
    if (ok) api.machines.putDown(entry, t.tx, t.ty)
    else api.machines.putDown(entry, origin.x, origin.y) // not allowed: back where it was
  }

  return {
    get visible() {
      return open
    },
    get hits() {
      return hits
    },
    get dragging() {
      return drag
    },
    open() {
      open = true
      selected = null
      confirm = null
      collapsed = false
      shownH = PANEL_H
    },
    get collapsed() {
      return collapsed
    },
    close() {
      open = false
    },

    update(dt) {
      const target = collapsed ? COLLAPSED_H : PANEL_H
      shownH += Math.sign(target - shownH) * Math.min(Math.abs(target - shownH), SLIDE_SPEED * dt)
      // Holding a placed machine lifts it.
      if (press?.placed && !drag && (press.t += dt) >= HOLD_TIME) {
        if (api.canLift(press.placed)) {
          const entry = api.machines.pickUp(press.placed)
          drag = { entry, from: 'world', x: press.x, y: press.y, origin: { x: entry.x, y: entry.y } }
          collapsed = true
        }
        press = null
      }
    },

    pointer(e) {
      if (!open) return
      if (e.type === 'down') {
        if (confirm) {
          const h = hits.find((h) => contains(h.rect, e.x, e.y))
          if (h?.action === 'yes') {
            api.onSold(api.machines.sell(confirm))
            selected = null
          }
          if (h) confirm = null
          return
        }
        const h = hits.find((h) => contains(h.rect, e.x, e.y))
        if (h?.action === 'close') return void (open = false)
        if (h?.action === 'expand') return void (collapsed = false)
        if (h?.action === 'shrink') return void (collapsed = true)
        if (h?.action === 'sell') return void (confirm = selected)
        if (h?.action === 'prev') return void page--
        if (h?.action === 'next') return void page++
        if (h?.stored) {
          selected = h.stored
          press = { x: e.x, y: e.y, stored: h.stored, t: 0 }
          return
        }
        if (onPanel(e.y)) return
        // On the shop: maybe a placed machine to hold.
        const placed = api.machineAt(e.x, e.y)
        press = placed ? { x: e.x, y: e.y, placed, t: 0 } : null
      } else if (e.type === 'move') {
        if (drag) Object.assign(drag, { x: e.x, y: e.y })
        else if (press?.stored && Math.hypot(e.x - press.x, e.y - press.y) > DRAG_START) {
          drag = { entry: press.stored, from: 'bodega', x: e.x, y: e.y }
          press = null
          collapsed = true
        } else if (press?.placed && Math.hypot(e.x - press.x, e.y - press.y) > DRAG_START) press = null
      } else if (e.type === 'up') {
        if (drag) drop(e.x, e.y)
        else if (press?.stored) api.onInfo?.(press.stored.type) // a tap: its Ficha (it stays selected for Vender)
        press = null
      }
    },

    draw(ctx) {
      if (!open) return
      hits = []
      const W = screen.width
      const top = panelTop()

      // Where a dragged machine would go: green if allowed, red if not.
      if (drag && !onPanel(drag.y)) {
        const t = api.toTile(drag.x, drag.y)
        // A compu turns toward the wall it's being put against.
        const isCompu = MACHINES[drag.entry.type].place === 'ciber'
        const sprite = machineSprite(drag.entry.type, 'idle', isCompu ? { x: t?.tx, y: t?.ty } : drag.entry)
        if (t) {
          const ok = api.machines.canPlace(drag.entry.type, t.tx, t.ty)
          const lift = MACHINES[drag.entry.type].place === 'table' ? 9 : 0
          ctx.globalAlpha = 0.85
          drawSprite(ctx, sprite, t.sx, t.sy + 16 - sprite.length - lift)
          ctx.globalAlpha = 0.45
          ctx.fillStyle = ok ? PALETTE.v : PALETTE.r
          ctx.fillRect(t.sx, t.sy, 16 * api.machines.width(drag.entry.type), 16)
          if (isCompu) {
            const c = chairOf({ x: t.tx, y: t.ty }) // and room for its chair
            ctx.fillRect(t.sx + (c.x - t.tx) * 16, t.sy + (c.y - t.ty) * 16, 16, 16)
          }
          ctx.globalAlpha = 1
        } else {
          ctx.globalAlpha = 0.6
          drawSprite(ctx, sprite, drag.x - 8, drag.y - sprite.length + 4)
          ctx.globalAlpha = 1
        }
      }

      const h = Math.round(shownH)
      panel(ctx, 2, top, W - 4, h, drag?.from === 'world' && onPanel(drag.y) ? 'x' : 'w') // green: drop here
      drawText(ctx, 'Bodega', 7, top + 4, 'B', { bold: true })
      const hint = drag?.from === 'world' ? 'Suelte aquí para guardar' : drag ? 'Suelte en la tienda' : collapsed ? 'Toque para abrir' : 'Arrastre a la tienda'
      drawText(ctx, hint, 7 + textWidth('Bodega', { bold: true }) + 6, top + 4, 'g')
      if (!drag) {
        const close = buttonRect('X', 0, top + 3)
        close.x = W - close.w - 6
        button(ctx, close, 'r')
        hits.push({ rect: close, action: 'close' })
        // Tapping the open card's title shrinks it, to see (and hold) what's behind it.
        if (!collapsed && h >= PANEL_H) hits.push({ rect: { x: 2, y: top, w: W - 4, h: 16 }, action: 'shrink' })
      }
      // Shrunk (or still moving): just the title strip; tapping it opens the card again.
      if (collapsed || h < PANEL_H) {
        if (collapsed && !drag) hits.push({ rect: { x: 2, y: top, w: W - 4, h }, action: 'expand' })
        return
      }

      const perPage = Math.floor((W - 24) / CELL)
      const items = shop.bodega
      const pages = Math.max(1, Math.ceil(items.length / perPage))
      page = Math.min(Math.max(0, page), pages - 1)
      if (!items.length) {
        wrapText('Bodega vacía. Para comprar equipo vaya a Surtir -> Mejoras.', W - 20).forEach((l, i) => drawText(ctx, l, 7, top + 22 + i * LINE, 'g'))
      }
      items.slice(page * perPage, page * perPage + perPage).forEach((stored, i) => {
        const r = { x: 12 + i * CELL, y: top + 18, w: CELL - 4, h: 32 }
        fill(ctx, r.x, r.y, r.w, r.h, stored === selected ? 't' : 'e')
        if (drag?.entry !== stored) {
          const sprite = machineSprite(stored.type, 'idle', stored)
          drawSprite(ctx, sprite, r.x + Math.floor((r.w - sprite[0].length) / 2), r.y + r.h - sprite.length - 2)
        }
        hits.push({ rect: r, stored })
      })
      if (page > 0) {
        const prev = buttonRect('<', 2, top + 26)
        button(ctx, prev, 'B')
        hits.push({ rect: prev, action: 'prev' })
      }
      if (page < pages - 1) {
        const next = buttonRect('>', W - 16, top + 26)
        button(ctx, next, 'B')
        hits.push({ rect: next, action: 'next' })
      }

      // Selected: its name and Vender.
      if (selected && shop.bodega.includes(selected)) {
        drawText(ctx, MACHINES[selected.type].name, 7, top + 54, 'k', { bold: true })
        const value = api.machines.sellValue(selected)
        const sell = buttonRect(value ? `Vender L${value}` : 'Botar', 0, top + 65) // a dead plant just gets thrown away
        sell.x = W - sell.w - 6
        button(ctx, sell, 'v')
        hits.push({ rect: sell, action: 'sell' })
      }

      // How to use it.
      fill(ctx, 3, top + TIPS_TOP - 4, W - 6, 1, 'G')
      let hy = top + TIPS_TOP
      for (const l of tipLines) {
        drawText(ctx, l, 7, hy, 'K')
        hy += LINE
      }

      // Confirm the sale.
      if (confirm) {
        const w = 170, h = 52, x = Math.floor((W - w) / 2), y = Math.floor((screen.height - h) / 2)
        panel(ctx, x, y, w, h, 'w')
        const q = `¿Vender por L${api.machines.sellValue(confirm)}?`
        drawText(ctx, MACHINES[confirm.type].name, x + 6, y + 5, 'B', { bold: true })
        drawText(ctx, q, x + 6, y + 16, 'k')
        const yes = buttonRect('Sí', x + 6, y + h - 19, 60)
        const no = buttonRect('No', 0, y + h - 19, 60)
        no.x = x + w - no.w - 6
        button(ctx, yes, 'v')
        button(ctx, no, 'r')
        hits = [{ rect: yes, action: 'yes' }, { rect: no, action: 'no' }]
      }
    },
  }
}
