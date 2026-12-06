// Title screen: "Historia de Fotocopias en los 2000s" (the era on a smaller third line), the copy
// shop's street front at dawn,
// Continuar (if there's a save) and Nueva partida (asks first if it would replace the save), which
// opens the new game setup: the shop's name (the front above shows it on its sign as you type).
import { fill, panel, button, buttonRect, contains, drawText, textWidth } from './draw.js'
import { drawSpriteScaled } from '../engine/sprite.js'
import { textSprite } from '../engine/text.js'
import { shopFrontArt, GRASS, SIDEWALK } from '../street/art.js'
import { drawSprite } from '../engine/sprite.js'
import { sampleLighting, rgb } from '../world/lighting.js'
import { createConfirm } from './confirm.js'
import { hasSave, loadSave } from '../save.js'
import { createNameField } from './nameField.js'
import { drawClerkPicker, PICKER_H } from './clerkPicker.js'
import { wallSign } from '../art/props.js'
import { DEFAULT_SHOP_NAME, nameProblem, finalName } from '../shopName.js'
import { clearButtons, buttonAt } from './draw.js'
import { getAudio, sfx } from '../audio/audio.js'

// Set by vite.config.js at build time (missing when not built by Vite, e.g. in tests).
const VERSION = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : 'dev'

// Clouds: [x, y relative to the title, width, pixels per second].
const CLOUDS = [[10, -4, 34, 3], [120, 52, 26, 2], [60, 84, 40, 4], [170, 118, 22, 3]]

const SETUP_H = 112 + PICKER_H // the Nueva partida panel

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

// onContinue(), onNew({ shopName }): what to start.
export function createSplash(screen, input, { onContinue, onNew }) {
  const confirm = createConfirm(screen)
  const title1 = textSprite('Historia de', 'w', { trim: true })
  const title2 = textSprite('Fotocopias', 'y', { bold: true, trim: true })
  const shadow1 = textSprite('Historia de', 'k', { trim: true })
  const shadow2 = textSprite('Fotocopias', 'k', { bold: true, trim: true })
  const title3 = textSprite('en los 2000s', 'w', { bold: true, trim: true }) // smaller: the font at 1×
  const shadow3 = textSprite('en los 2000s', 'k', { bold: true, trim: true })
  const TITLE_H = 54 // the three lines
  const saved = hasSave()
  const savedName = saved ? finalName(loadSave()?.shopName ?? DEFAULT_SHOP_NAME) : DEFAULT_SHOP_NAME
  let hits = []
  let time = 0
  let setup = false // the new game setup is open
  let gender = 'm' // who runs the shop
  const field = createNameField(screen)
  const openSetup = () => {
    setup = true
    field.value = DEFAULT_SHOP_NAME
    gender = 'm'
  }

  function tap(x, y) {
    // Any tap may start the sound (browsers only allow it after one).
    const audio = getAudio()
    const wasOn = audio?.unlocked
    audio?.unlock()
    if (buttonAt(x, y)) sfx('tap')
    if (confirm.visible) return confirm.tap(x, y)
    const h = hits.find((h) => contains(h.rect, x, y))
    if (h?.id === 'music') return wasOn ? audio.setMusic(!audio.settings.music) : audio?.setMusic(true)
    if (setup) {
      if (h?.id === 'back') {
        setup = false
        field.hide()
      }
      if (h?.gender) {
        gender = h.gender
        sfx('tap')
      }
      if (h?.id === 'start') {
        if (nameProblem(field.value)) return sfx('nope')
        field.hide()
        onNew({ shopName: field.value.trim(), clerkGender: gender })
      }
      return
    }
    if (h?.id === 'continue') onContinue()
    if (h?.id === 'new') {
      if (saved) confirm.show('Nueva partida', 'Se borra la partida guardada.', openSetup)
      else openSetup()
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
      // Naming a new shop: the front moves up so its sign stays above the setup panel (the title
      // only shows if there's room for it).
      const shopY = setup ? H - SETUP_H - 4 - 2 * 74 : Math.max(TITLE_MIN + TITLE_H + 4, buttonsTop - 192 - 6)
      const titleY = Math.max(TITLE_MIN, Math.floor((shopY - TITLE_H) / 2))
      const showTitle = titleY + TITLE_H <= shopY

      // A few slow clouds.
      for (const [cx, cy, cw, speed] of CLOUDS) {
        const x = Math.floor(((cx + time * speed) % (W + cw + 20)) - cw - 10)
        drawCloud(ctx, x, Math.floor(titleY + cy), cw)
      }

      // Title (font at 2×, still crisp).
      const t1x = Math.floor((W - title1[0].length * 2) / 2)
      const t2x = Math.floor((W - title2[0].length * 2) / 2)
      if (showTitle) {
        drawSpriteScaled(ctx, shadow1, t1x + 2, titleY + 2, 2)
        drawSpriteScaled(ctx, title1, t1x, titleY, 2)
        drawSpriteScaled(ctx, shadow2, t2x + 2, titleY + 22, 2)
        drawSpriteScaled(ctx, title2, t2x, titleY + 20, 2)
        const t3x = Math.floor((W - title3[0].length) / 2)
        drawSprite(ctx, shadow3, t3x + 1, titleY + 43)
        drawSprite(ctx, title3, t3x, titleY + 42)
      }

      for (let x = 0; x < W; x += 16) for (let y = shopY + 100; y < shopY + 192; y += 16) drawSprite(ctx, GRASS, x, y)
      // While naming a new shop, its sign shows the name being typed (if it fits).
      const shownName = setup ? (nameProblem(field.value) ? DEFAULT_SHOP_NAME : field.value.trim()) : savedName
      drawSpriteScaled(ctx, shopFrontArt('day', false, shownName), Math.floor((W - 128) / 2), shopY, 2)
      for (let x = 0; x < W; x += 16) drawSprite(ctx, SIDEWALK, x, shopY + 192 - 4)
      fill(ctx, 0, shopY + 204, W, H - shopY - 204, 'k')

      hits = []
      if (setup) drawSetup(ctx, W, H, shownName)
      else drawButtons(ctx, W, H, buttonsTop)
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
    inspect: () => ({ hits, confirm, setup, field, gender }),
  }

  // Nueva partida: the shop's name, with the wall sign as it'll look (the street one is above).
  function drawSetup(ctx, W, H, shownName) {
    const ph = SETUP_H, x = 6, w = W - 12, y = H - ph - 4
    panel(ctx, x, y, w, ph, 'w')
    drawText(ctx, 'Nueva partida', x + 6, y + 5, 'B', { bold: true })
    drawText(ctx, 'Nombre de la tienda', x + 6, y + 18, 'k')
    const r = { x: x + 6, y: y + 29, w: w - 12, h: 14 }
    field.place(r)
    field.draw(ctx, time)
    const problem = nameProblem(field.value)
    drawText(ctx, problem || 'Así se verá adentro:', x + 6, y + 46, problem ? 'r' : 'g')
    const sign = wallSign(shownName)
    drawSprite(ctx, sign, Math.floor((W - sign[0].length) / 2), y + 57)
    // Who runs it: the two clerks, tap one.
    hits.push(...drawClerkPicker(ctx, W / 2, y + 57 + sign.length + 6, gender))
    const back = buttonRect('Volver', x + 6, y + ph - 19, 60)
    const start = buttonRect('Empezar', 0, y + ph - 19, 80)
    start.x = x + w - 6 - start.w
    button(ctx, back, 'K')
    button(ctx, start, problem ? 'g' : 'v')
    hits.push({ rect: back, id: 'back' }, { rect: start, id: 'start' })
  }

  function drawButtons(ctx, W, H, buttonsTop) {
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
  }
}
