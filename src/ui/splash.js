// Title screen: "Historia de Fotocopias", the copy shop's street front at dawn,
// Continuar (if there's a save) and Nueva partida (asks first if it would replace the save).
import { fill, button, buttonRect, contains, drawText, textWidth } from './draw.js'
import { drawSpriteScaled } from '../engine/sprite.js'
import { textSprite } from '../engine/text.js'
import { SHOP, GRASS, SIDEWALK } from '../street/art.js'
import { drawSprite } from '../engine/sprite.js'
import { sampleLighting, rgb } from '../world/lighting.js'
import { createConfirm } from './confirm.js'
import { hasSave } from '../save.js'
import { clearButtons, buttonAt } from './draw.js'
import { getAudio, sfx } from '../audio/audio.js'

// Set by vite.config.js at build time (missing when not built by Vite, e.g. in tests).
const VERSION = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : 'dev'

// Clouds: [x, y relative to the title, width, pixels per second].
const CLOUDS = [[10, -4, 34, 3], [120, 52, 26, 2], [60, 84, 40, 4], [170, 118, 22, 3]]

// A little speaker icon (7×7).
function drawSpeaker(ctx, x, y) {
  fill(ctx, x, y + 2, 2, 3, 'w')
  fill(ctx, x + 2, y + 1, 1, 5, 'w')
  fill(ctx, x + 3, y, 1, 7, 'w')
  fill(ctx, x + 5, y + 2, 1, 3, 'w')
  fill(ctx, x + 6, y + 1, 1, 1, 'w')
  fill(ctx, x + 6, y + 5, 1, 1, 'w')
}

// A puffy pixel cloud: flat bottom, bumps on top.
function drawCloud(ctx, x, y, w) {
  fill(ctx, x, y + 6, w, 5, 'w')
  fill(ctx, x + 4, y + 3, Math.floor(w * 0.45), 4, 'w')
  fill(ctx, x + Math.floor(w * 0.4), y, Math.floor(w * 0.35), 7, 'w')
  fill(ctx, x + 2, y + 11, w - 4, 1, 'G')
}

// onContinue(), onNew(): what to start.
export function createSplash(screen, input, { onContinue, onNew }) {
  const confirm = createConfirm(screen)
  const title1 = textSprite('Historia de', 'w', { trim: true })
  const title2 = textSprite('Fotocopias', 'y', { bold: true, trim: true })
  const shadow1 = textSprite('Historia de', 'k', { trim: true })
  const shadow2 = textSprite('Fotocopias', 'k', { bold: true, trim: true })
  const saved = hasSave()
  let hits = []
  let time = 0

  function tap(x, y) {
    // Any tap may start the sound (browsers only allow it after one).
    const audio = getAudio()
    const wasOn = audio?.unlocked
    audio?.unlock()
    if (buttonAt(x, y)) sfx('tap')
    if (confirm.visible) return confirm.tap(x, y)
    const h = hits.find((h) => contains(h.rect, x, y))
    if (h?.id === 'music') return wasOn ? audio.setMusic(!audio.settings.music) : audio?.setMusic(true)
    if (h?.id === 'continue') onContinue()
    if (h?.id === 'new') {
      if (saved) confirm.show('Nueva partida', 'Se borra la partida guardada.', onNew)
      else onNew()
    }
  }

  return {
    update(dt) {
      time += dt
      getAudio()?.music('intro')
      for (const e of input.consumeEvents()) if (e.type === 'down') tap(e.x, e.y)
    },
    render() {
      const { ctx, width: W, height: H } = screen
      clearButtons()
      // Dawn sky.
      const light = sampleLighting(8.3)
      for (let y = 0; y < H; y++) {
        const t = Math.min(1, y / (H * 0.7))
        ctx.fillStyle = rgb(light.skyTop.map((v, i) => Math.round(v + (light.skyBottom[i] - v) * t)))
        ctx.fillRect(0, y, W, 1)
      }

      // The shop's street front, big, on its sidewalk; the title centered in the sky above.
      const buttonsTop = H - 62
      const TITLE_MIN = 26 // below the music button (top left)
      const shopY = Math.max(TITLE_MIN + 48, buttonsTop - 192 - 6)
      const titleY = Math.max(TITLE_MIN, Math.floor((shopY - 44) / 2))

      // A few slow clouds.
      for (const [cx, cy, cw, speed] of CLOUDS) {
        const x = Math.floor(((cx + time * speed) % (W + cw + 20)) - cw - 10)
        drawCloud(ctx, x, Math.floor(titleY + cy), cw)
      }

      // Title (font at 2×, still crisp).
      const t1x = Math.floor((W - title1[0].length * 2) / 2)
      const t2x = Math.floor((W - title2[0].length * 2) / 2)
      drawSpriteScaled(ctx, shadow1, t1x + 2, titleY + 2, 2)
      drawSpriteScaled(ctx, title1, t1x, titleY, 2)
      drawSpriteScaled(ctx, shadow2, t2x + 2, titleY + 22, 2)
      drawSpriteScaled(ctx, title2, t2x, titleY + 20, 2)

      for (let x = 0; x < W; x += 16) for (let y = shopY + 100; y < shopY + 192; y += 16) drawSprite(ctx, GRASS, x, y)
      drawSpriteScaled(ctx, SHOP.day, Math.floor((W - 128) / 2), shopY, 2)
      for (let x = 0; x < W; x += 16) drawSprite(ctx, SIDEWALK, x, shopY + 192 - 4)
      fill(ctx, 0, shopY + 204, W, H - shopY - 204, 'k')

      // Buttons.
      hits = []
      let by = buttonsTop + 8
      if (saved) {
        const b = buttonRect('Continuar', 0, by, 120)
        b.x = Math.floor((W - b.w) / 2)
        button(ctx, b, 'v')
        hits.push({ rect: b, id: 'continue' })
        by += 20
      }
      const n = buttonRect('Nueva partida', 0, by, 120)
      n.x = Math.floor((W - n.w) / 2)
      button(ctx, n, saved ? 'B' : 'v')
      hits.push({ rect: n, id: 'new' })
      const credit = 'Hecho en Honduras'
      if (by + 30 < H) drawText(ctx, credit, Math.floor((W - textWidth(credit)) / 2), H - 12, 'g')
      // Music button, top left (sound can only start after a tap).
      const audio = getAudio()
      const label = !audio?.unlocked ? 'Activar música' : audio.settings.music ? 'Música: Sí' : 'Música: No'
      const mb = buttonRect(label, 3, 3, 0, 6)
      mb.w += 10
      button(ctx, { ...mb, label: '' }, audio?.unlocked && audio.settings.music ? 'v' : 'K')
      drawSpeaker(ctx, mb.x + 4, mb.y + 3)
      drawText(ctx, label, mb.x + 15, mb.y + 1, 'w', { bold: true })
      hits.push({ rect: mb, id: 'music' })

      // Version of this build (from the deploy workflow; "dev" locally), top-right corner.
      drawText(ctx, VERSION, W - textWidth(VERSION) - 3, 2, 'k')
      confirm.draw(ctx)
    },
    inspect: () => ({ hits, confirm }),
  }
}
