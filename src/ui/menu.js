// Menu button (☰, bottom right) and its panel: Inventario, Surtir, Bodega, Préstamos (Banco
// Atlas: ui/loansCard.js), Historia (the year, the numbers and the story: ui/historyCard.js), Salvar, Ajustes (the
// shop's name, sound and Ayudas: ui/settingsCard.js), Salir.
// Time stops while it's open.
import { panel, fill, button, buttonRect, contains, drawText } from './draw.js'
import { sfx } from '../audio/audio.js'

// Colored by group, with a gap between groups: the shop (wood and green), the bank (blue), the
// story (the wall's teal), the game (grey, and red to leave).
const ITEMS = [
  { id: 'inventario', label: 'Inventario', color: 'o', group: 0 },
  { id: 'surtir', label: 'Surtir', color: 'v', group: 0 },
  { id: 'bodega', label: 'Bodega', color: 'O', group: 0 },
  { id: 'prestamos', label: 'Préstamos', color: 'B', group: 1 },
  { id: 'historia', label: 'Historia', color: 'M', group: 2 },
  { id: 'salvar', label: 'Salvar', color: 'K', group: 3 },
  { id: 'ajustes', label: 'Ajustes', color: 'K', group: 3 },
  { id: 'salir', label: 'Salir', color: 'r', group: 3 },
]
const GROUP_GAP = 4
const SIZE = 18
const MARGIN = 4

export function createMenu(screen) {
  let open = false
  let shown = false // the ☰ button is on screen
  let hits = []

  const iconRect = () => ({ x: screen.width - SIZE - MARGIN, y: screen.height - SIZE - 2, w: SIZE, h: SIZE })

  return {
    get open() {
      return open
    },
    get hits() {
      return hits
    },
    close() {
      open = false
    },
    // Returns the chosen item id, 'consumed' for other taps on the menu, or null.
    tap(px, py) {
      if (!shown) return null
      if (contains(iconRect(), px, py)) {
        open = !open
        sfx('tap')
        return 'consumed'
      }
      if (!open) return null
      const hit = hits.find((h) => contains(h.rect, px, py))
      open = false // any other tap closes it
      return hit ? hit.id : 'consumed'
    },
    hide() {
      shown = false
      open = false
    },
    draw(ctx) {
      shown = true
      hits = []
      const r = iconRect()
      panel(ctx, r.x, r.y, r.w, r.h, open ? 'B' : 'K')
      for (let i = 0; i < 3; i++) fill(ctx, r.x + 4, r.y + 5 + i * 4, r.w - 8, 2, 'w') // ☰
      if (!open) return
      const w = 86
      const gaps = ITEMS.at(-1).group * GROUP_GAP
      const h = ITEMS.length * 18 + 6 + gaps
      const x = screen.width - w - MARGIN
      const y = r.y - h - 3
      panel(ctx, x, y, w, h, 'w')
      ITEMS.forEach((item, i) => {
        const b = buttonRect(item.label, x + 4, y + 4 + i * 18 + item.group * GROUP_GAP, w - 8)
        button(ctx, b, item.color)
        hits.push({ rect: b, id: item.id })
      })
    },
  }
}
