// Ajustes (☰ → Ajustes): the shop's name (with both signs as they'll look), Música, Efectos and
// Ayudas. Time stops while it's open. Listo keeps the name if it fits both signs; if not, it says
// why and stays open.
import { panel, button, buttonRect, contains, drawText } from './draw.js'
import { drawSprite } from '../engine/sprite.js'
import { createNameField } from './nameField.js'
import { wallSign } from '../art/props.js'
import { streetBoard } from '../street/art.js'
import { nameProblem } from '../shopName.js'
import { helpOn, setHelp } from '../minigames/guide.js'
import { getAudio, sfx } from '../audio/audio.js'

const ROW = 18

export function createSettingsCard(screen) {
  const field = createNameField(screen)
  let open = null // { name, onName }
  let hits = []
  let time = 0

  const toggles = () => {
    const audio = getAudio()?.settings ?? { music: true, fx: true }
    return [
      { id: 'music', label: 'Música', on: audio.music },
      { id: 'fx', label: 'Efectos', on: audio.fx },
      { id: 'help', label: 'Ayudas', on: helpOn() }, // the flashing contours (minigames/guide.js)
    ]
  }

  return {
    get visible() {
      return open !== null
    },
    get hits() {
      return hits
    },
    get field() {
      return field
    },
    // name: the shop's name now; onName(name) when Listo changes it.
    open(name, onName) {
      open = { name, onName }
      field.value = name
      time = 0
    },
    close() {
      open = null
      field.hide()
    },
    tap(px, py) {
      if (!open) return
      const hit = hits.find((h) => contains(h.rect, px, py))
      const audio = getAudio()
      if (hit?.id === 'music') audio?.setMusic(!audio.settings.music)
      if (hit?.id === 'fx') audio?.setFx(!audio.settings.fx)
      if (hit?.id === 'help') setHelp(!helpOn())
      if (hit?.id === 'done') {
        if (nameProblem(field.value)) return sfx('nope')
        const name = field.value.trim()
        if (name !== open.name) open.onName(name)
        this.close()
      }
    },
    update(dt) {
      time += dt
    },
    draw(ctx) {
      if (!open) return
      hits = []
      const W = screen.width
      const name = field.value.trim()
      const problem = nameProblem(field.value)
      const shown = problem ? open.name : name
      const wall = wallSign(shown)
      const street = streetBoard(shown)
      const w = W - 12, x = 6
      const h = 52 + street.h + 6 + wall.length + 6 + toggles().length * ROW + 24
      const y = Math.max(20, Math.floor((screen.height - h) / 2))
      panel(ctx, x, y, w, h, 'w')
      drawText(ctx, 'Ajustes', x + 6, y + 5, 'B', { bold: true })
      drawText(ctx, 'Nombre de la tienda', x + 6, y + 18, 'k')
      field.place({ x: x + 6, y: y + 29, w: w - 12, h: 14 })
      field.draw(ctx, time)
      drawText(ctx, problem || 'Así se verán los rótulos:', x + 6, y + 46, problem ? 'r' : 'g')
      // The street sign and the wall sign, as they'll look.
      let ry = y + 58
      drawSprite(ctx, street.grid, Math.floor((W - street.w) / 2), ry)
      ry += street.h + 6
      drawSprite(ctx, wall, Math.floor((W - wall[0].length) / 2), ry)
      ry += wall.length + 8
      for (const t of toggles()) {
        drawText(ctx, t.label, x + 6, ry + 2, 'k')
        const b = buttonRect(t.on ? 'Sí' : 'No', 0, ry, 36)
        b.x = x + w - b.w - 6
        button(ctx, b, t.on ? 'v' : 'g')
        hits.push({ rect: b, id: t.id })
        ry += ROW
      }
      const done = buttonRect('Listo', x + 6, y + h - 19, w - 12)
      button(ctx, done, problem ? 'g' : 'B')
      hits.push({ rect: done, id: 'done' })
    },
  }
}
