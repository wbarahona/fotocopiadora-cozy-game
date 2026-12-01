// The card shown while helping a customer: who they are, what they want,
// and the actions for the current step (offer, sell, copy job).
import { sfx } from '../audio/audio.js'
import { panel, fill, button, buttonRect, buttonRectRight, contains, drawText, textWidth } from './draw.js'
import { wrapText } from '../engine/text.js'
import { drawSprite } from '../engine/sprite.js'
import { ICONS } from '../art/items.js'
import { ITEM } from '../data/catalog.js'

const MARGIN = 2
const PAD = 4
const LINE = 10
const ROW = 12
const SLIDE_TIME = 0.25
const SHAKE_TIME = 0.4
const PER_PAGE = 7 // sell list rows per page

export function createHelpCard(screen) {
  let customer = null
  let inventory = null
  let mode = null // 'offer' | 'sell' | 'copy'
  let hint = null
  let selected = null // inventory item picked to sell
  let page = 0 // sell list page
  let slide = 0 // 0 hidden … 1 shown
  let closing = false
  let shake = null // { id, t }
  let layout = null // computed on draw: { top, buttons, rows }

  const width = () => screen.width - MARGIN * 2
  const innerW = () => width() - PAD * 2

  const shakeIt = (id) => {
    shake = { id, t: SHAKE_TIME }
    sfx('nope')
  }
  // whyNot(request): null if the shop can do it, or the reason it can't (shown when Aceptar is tapped).
  let whyNot = () => null
  const canAccept = () => !whyNot(customer.request)

  return {
    get visible() {
      return customer !== null
    },
    // While offering or selling, taps outside the card do nothing.
    get modal() {
      return customer !== null && !closing && (mode === 'offer' || mode === 'sell') // a closing card doesn't block
    },
    get customer() {
      return customer
    },
    // Last drawn layout (button and row rects), for tests.
    get layout() {
      return layout
    },
    get mode() {
      return mode
    },

    open(c, inv, check = () => null) {
      whyNot = check
      customer = c
      inventory = inv
      mode = 'offer'
      hint = null
      selected = null
      page = 0
      closing = false
      slide = 0
    },
    setMode(m, h = null) {
      mode = m
      hint = h
      selected = null
      page = 0
    },
    setHint(h) {
      hint = h
    },
    close() {
      closing = true
    },

    update(dt) {
      if (!customer) return
      slide = Math.min(1, Math.max(0, slide + (closing ? -dt : dt) / SLIDE_TIME))
      if (closing && slide === 0) customer = null
      if (shake && (shake.t -= dt) <= 0) shake = null
    },

    // Tap in screen pixels. Returns an action, 'consumed' (tap was on the card), or null.
    tap(px, py) {
      if (!customer || closing || !layout) return null
      for (const b of layout.buttons) {
        if (!contains(b, px, py)) continue
        if (b.id === 'accept' && !canAccept()) {
          shakeIt('accept')
          hint = whyNot(customer.request)
          return 'consumed'
        }
        if (b.id === 'sell') return { type: 'sell', item: selected, qty: Math.min(selected.stock, customer.request.qty) }
        if (b.id === 'prev' || b.id === 'next') {
          page += b.id === 'next' ? 1 : -1
          return 'consumed'
        }
        return { type: b.id }
      }
      for (const r of layout.rows) {
        if (!contains(r, px, py)) continue
        const want = customer.request
        if (r.item.id === want.item && r.item.stock > 0) selected = r.item // not enough? sell what there is
        else {
          selected = null
          shakeIt(r.item.id)
        }
        return 'consumed'
      }
      return contains(layout.card, px, py) ? 'consumed' : null
    },

    // anchorTop: where the card should sit (just below the characters).
    draw(ctx, anchorTop) {
      if (!customer) return
      const w = width()
      const want = customer.request
      const lines = wrapText(`“${want.text}”`, innerW())
      const hintLines = hint ? wrapText(hint, innerW()) : []

      // Height of the content for this mode.
      // Sell list: what's in stock, plus what they asked for (so a 0 shows up in red).
      // The requested item always goes first, so it's never on another page.
      const listed = inventory
        .filter((i) => !ITEM[i.id]?.forShop && (i.stock > 0 || i.id === want.item))
        .sort((a, b) => (b.id === want.item) - (a.id === want.item))
      const pages = Math.max(1, Math.ceil(listed.length / PER_PAGE))
      page = Math.min(Math.max(0, page), pages - 1)
      const pageItems = listed.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE)

      let h = PAD + LINE + lines.length * LINE + 4
      if (mode === 'sell') h += Math.min(listed.length, PER_PAGE) * ROW + 4 + (pages > 1 ? 16 : 0)
      h += hintLines.length * LINE + (hintLines.length ? 4 : 0)
      h += 14 + PAD

      const shown = Math.max(1, Math.min(anchorTop, screen.height - h - MARGIN))
      const eased = 1 - (1 - slide) ** 3
      const top = Math.round(screen.height + (shown - screen.height) * eased)
      const x = MARGIN
      const dxFor = (id) => (shake && shake.id === id ? Math.round(Math.sin(shake.t * 60) * 2) : 0)

      panel(ctx, x, top, w, h, 'w')
      let y = top + PAD - 1
      drawText(ctx, customer.name, x + PAD, y, 'B', { bold: true })
      y += LINE
      for (const l of lines) {
        drawText(ctx, l, x + PAD, y, 'k')
        y += LINE
      }
      y += 4

      const buttons = []
      const rows = []

      if (mode === 'sell') {
        // Columns: name | price | stock | [Vender] (right-aligned).
        // Laid out from the right so price and stock always clear the Vender button.
        const right = x + w - PAD + 2
        // Not enough in stock still sells what there is (the red number shows how many).
        const sellLabel = 'Vender'
        const sellW = buttonRect(sellLabel, 0, 0, 0, 3, false).w
        const stockW = Math.max(0, ...listed.map((i) => textWidth(String(i.stock), { bold: true })))
        const priceW = Math.max(0, ...listed.map((i) => textWidth(`L${i.price}`)))
        const stockX = right - sellW - 4 - stockW
        const priceX = stockX - 5 - priceW
        for (const item of pageItems) {
          const r = { x: x + PAD - 2, y, w: innerW() + 4, h: ROW, item }
          rows.push(r)
          const dx = dxFor(item.id)
          if (item === selected) fill(ctx, r.x, r.y, r.w, r.h, 't')
          else if (item.id === want.item) fill(ctx, r.x, r.y, r.w, r.h, 'e') // what they asked for
          if (ICONS[item.id]) drawSprite(ctx, ICONS[item.id], r.x + 2 + dx, y + 2)
          drawText(ctx, item.name, r.x + 12 + dx, y + 1, 'k')
          drawText(ctx, `L${item.price}`, priceX + priceW - textWidth(`L${item.price}`) + dx, y + 1, 'K') // right-aligned, clear of long names
          const short = item.id === want.item && item.stock < want.qty
          drawText(ctx, String(item.stock), stockX + dx, y + 1, short ? 'r' : 'B', { bold: true })
          if (item === selected) buttons.push({ ...buttonRectRight(sellLabel, right, y - 1, 0, 3, false), id: 'sell' })
          y += ROW
        }
        y += 4
        if (pages > 1) {
          if (page > 0) buttons.push({ ...buttonRect('<', x + PAD, y), id: 'prev' })
          if (page < pages - 1) buttons.push({ ...buttonRectRight('>', x + w - PAD, y), id: 'next' })
          const label = `${page + 1} de ${pages}`
          drawText(ctx, label, x + Math.floor((w - textWidth(label)) / 2), y + 2, 'g')
          y += 16
        }
      }

      for (const l of hintLines) {
        drawText(ctx, l, x + PAD, y, 'g')
        y += LINE
      }
      if (hintLines.length) y += 4

      const reject = { ...buttonRectRight('Rechazar', x + w - PAD, y, 60), id: 'reject' }
      if (mode === 'offer') buttons.push({ ...buttonRect('Aceptar', x + PAD, y, 60), id: 'accept' })
      buttons.push(reject)

      for (const b of buttons) {
        const color = b.id === 'reject' ? 'r' : b.id === 'accept' && !canAccept() ? 'g' : b.id === 'prev' || b.id === 'next' ? 'B' : 'v'
        button(ctx, b, color, { dx: dxFor(b.id) })
      }
      layout = { card: { x, y: top, w, h }, buttons, rows }
    },
  }
}
