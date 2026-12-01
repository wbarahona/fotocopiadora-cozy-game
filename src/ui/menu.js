// Menu button (☰, bottom right) and its panel: Inventario, Surtir, Bodega, Salvar, Ayudas, Sonido, Salir.
// Time stops while it's open.
import { panel, fill, button, buttonRect, contains, drawText } from './draw.js'
import { helpOn, setHelp } from '../minigames/guide.js'
import { getAudio, sfx } from '../audio/audio.js'

const ITEMS = [
  { id: 'inventario', label: 'Inventario', color: 'K' },
  { id: 'surtir', label: 'Surtir', color: 'v' },
  { id: 'bodega', label: 'Bodega', color: 'O' },
  { id: 'salvar', label: 'Salvar', color: 'B' },
  { id: 'ayudas', label: 'Ayudas', color: 'K' }, // the flashing contours (minigames/guide.js)
  { id: 'sonido', label: 'Sonido', color: 'K' },
  { id: 'salir', label: 'Salir', color: 'r' },
]
const SIZE = 18
const MARGIN = 4

export function createMenu(screen) {
  let open = false
  let shown = false // the ☰ button is on screen
  let hits = []
  let sound = false // showing the Sonido toggles

  const iconRect = () => ({ x: screen.width - SIZE - MARGIN, y: screen.height - SIZE - 2, w: SIZE, h: SIZE })

  // Sonido: Música and Efectos, each Sí or No, and Listo.
  function drawSound(ctx, icon) {
    const settings = getAudio()?.settings ?? { music: true, fx: true }
    const w = 120
    const h = 3 * 18 + 22
    const x = screen.width - w - MARGIN
    const y = icon.y - h - 3
    panel(ctx, x, y, w, h, 'w')
    drawText(ctx, 'Sonido', x + 6, y + 4, 'B', { bold: true })
    ;[['music', 'Música', settings.music], ['fx', 'Efectos', settings.fx]].forEach(([id, label, on], i) => {
      const ry = y + 18 + i * 18
      drawText(ctx, label, x + 6, ry + 2, 'k')
      const b = buttonRect(on ? 'Sí' : 'No', 0, ry, 36)
      b.x = x + w - b.w - 6
      button(ctx, b, on ? 'v' : 'g')
      hits.push({ rect: b, id })
    })
    const done = buttonRect('Listo', x + 6, y + h - 19, w - 12)
    button(ctx, done, 'B')
    hits.push({ rect: done, id: 'done' })
  }

  return {
    get open() {
      return open
    },
    get hits() {
      return hits
    },
    close() {
      open = false
      sound = false
    },
    // Returns the chosen item id, 'consumed' for other taps on the menu, or null.
    tap(px, py) {
      if (!shown) return null
      if (contains(iconRect(), px, py)) {
        open = !open
        sound = false
        sfx('tap')
        return 'consumed'
      }
      if (!open) return null
      const hit = hits.find((h) => contains(h.rect, px, py))
      if (sound) {
        // Toggles stay open until Listo (or a tap outside).
        const audio = getAudio()
        if (hit?.id === 'music') audio?.setMusic(!audio.settings.music)
        else if (hit?.id === 'fx') audio?.setFx(!audio.settings.fx)
        else open = sound = false
        return 'consumed'
      }
      if (hit?.id === 'sonido') {
        sound = true
        return 'consumed'
      }
      if (hit?.id === 'ayudas') {
        setHelp(!helpOn())
        return 'consumed'
      }
      open = false // any other tap closes it
      return hit ? hit.id : 'consumed'
    },
    hide() {
      shown = false
      open = false
      sound = false
    },
    draw(ctx) {
      shown = true
      hits = []
      const r = iconRect()
      panel(ctx, r.x, r.y, r.w, r.h, open ? 'B' : 'K')
      for (let i = 0; i < 3; i++) fill(ctx, r.x + 4, r.y + 5 + i * 4, r.w - 8, 2, 'w') // ☰
      if (!open) return
      if (sound) return drawSound(ctx, r)
      const w = 86
      const h = ITEMS.length * 18 + 6
      const x = screen.width - w - MARGIN
      const y = r.y - h - 3
      panel(ctx, x, y, w, h, 'w')
      ITEMS.forEach((item, i) => {
        const b = buttonRect(item.id === 'ayudas' ? `Ayudas: ${helpOn() ? 'Sí' : 'No'}` : item.label, x + 4, y + 4 + i * 18, w - 8)
        button(ctx, b, item.color)
        hits.push({ rect: b, id: item.id })
      })
    },
  }
}
